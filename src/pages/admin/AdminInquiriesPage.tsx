import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import {
  formatInquiryStatusLabel,
  retryInquiryEmail,
  updateInquiry,
} from '../../lib/repository';
import { IconCheck, IconClose, IconRefresh } from '../../components/icons/BrandIcons';
import type { InquiryRecord, InquiryStatus, InquiryType } from '../../types/models';

interface AdminInquiriesPageProps {
  inquiryType: InquiryType;
}

const STATUS_OPTIONS: InquiryStatus[] = ['new', 'in_review', 'contacted', 'confirmed', 'closed'];

function badgeForStatus(status: InquiryStatus): string {
  switch (status) {
    case 'confirmed':
      return 'badge--green';
    case 'in_review':
      return 'badge--blue';
    case 'contacted':
      return 'badge--amber';
    case 'closed':
      return 'badge--slate';
    default:
      return 'badge--orange';
  }
}

export const AdminInquiriesPage: React.FC<AdminInquiriesPageProps> = ({ inquiryType }) => {
  const { inquiries, settings, refreshAdmin } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const availableStatuses =
    inquiryType === 'booking'
      ? STATUS_OPTIONS
      : STATUS_OPTIONS.filter((s) => s !== 'confirmed');

  const records = inquiries
    .filter((i) => i.type === inquiryType)
    .filter((i) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        i.referenceId.toLowerCase().includes(q) ||
        i.fullName.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || i.status === statusFilter;
      return matchSearch && matchStatus;
    });

  const openDetail = (inq: InquiryRecord) => {
    setSelected(inq);
    setDraftStatus(inq.status);
    setDraftNotes(inq.internalNotes || '');
    setFeedback(null);
  };

  const handleSave = async (overrideStatus?: InquiryStatus) => {
    if (!selected) return;
    const nextStatus = overrideStatus ?? draftStatus;
    try {
      setSaving(true);
      setFeedback(null);
      await updateInquiry(selected.id, { status: nextStatus, internalNotes: draftNotes });
      setSelected({ ...selected, status: nextStatus, internalNotes: draftNotes });
      setDraftStatus(nextStatus);
      await refreshAdmin();
      setFeedback('Status and follow-up notes saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkEmailReceived = async () => {
    if (!selected || retrying || saving) return;
    try {
      setSaving(true);
      await updateInquiry(selected.id, { emailStatus: 'sent', emailLastError: '' });
      setSelected({ ...selected, emailStatus: 'sent', emailLastError: '' });
      await refreshAdmin();
      setFeedback('Email marked received by Admin.');
    } catch {
      setFeedback('Unable to record email verification. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRetryEmail = async () => {
    if (!selected) return;
    try {
      setRetrying(true);
      setFeedback(null);
      const result = await retryInquiryEmail(selected, settings.notificationEmail);
      setSelected({ ...selected, emailStatus: result.status, emailLastError: result.error });
      await refreshAdmin();
      setFeedback(
        result.status === 'sent'
          ? 'FormSubmit accepted the notification. Inbox delivery is not independently verified.'
          : result.error || 'Email delivery remains pending/failed.'
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-card">
        <div className="admin-toolbar">
          <input
            type="search"
            className="field__control"
            style={{ maxWidth: 280 }}
            placeholder="Search name, email or reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filter by status"
            className="field__control"
            style={{ width: 'auto', minWidth: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | InquiryStatus)}
          >
            <option value="all">All statuses</option>
            {availableStatuses.map((s) => (
              <option key={s} value={s}>
                {formatInquiryStatusLabel(s)}
              </option>
            ))}
          </select>
        </div>

        {records.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '24px 0' }}>
            No {inquiryType} records match the current filter.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Reference</th>
                  <th scope="col" role="columnheader">Customer</th>
                  {inquiryType === 'service' && <th scope="col" role="columnheader">Service</th>}
                  {inquiryType === 'booking' && (
                    <>
                      <th scope="col" role="columnheader">Request For</th>
                      <th scope="col" role="columnheader">Preferred Date</th>
                    </>
                  )}
                  <th scope="col" role="columnheader">Status</th>
                  <th scope="col" role="columnheader">Email</th>
                  <th scope="col" role="columnheader">Action</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {records.map((inq) => (
                  <tr role="row" key={inq.id}>
                    <td role="cell" data-label="Reference" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{inq.referenceId}</td>
                    <td role="cell" data-label="Customer">
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{inq.fullName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{inq.email}</div>
                    </td>
                    {inquiryType === 'service' && <td role="cell" data-label="Service">{inq.serviceTitle || '—'}</td>}
                    {inquiryType === 'booking' && (
                      <>
                        <td role="cell" data-label="Request For">{inq.eventTitle || inq.serviceTitle || 'Consultation'}</td>
                        <td role="cell" data-label="Preferred Date">
                          {inq.preferredDate || '—'} {inq.preferredTime ? `· ${inq.preferredTime}` : ''}
                        </td>
                      </>
                    )}
                    <td role="cell" data-label="Status">
                      <span className={`badge ${badgeForStatus(inq.status)}`}>
                        {formatInquiryStatusLabel(inq.status)}
                      </span>
                    </td>
                    <td role="cell" data-label="Email">
                      <span
                        className={`badge ${
                          inq.emailStatus === 'sent'
                            ? 'badge--green'
                            : inq.emailStatus === 'failed'
                            ? 'badge--red'
                            : 'badge--slate'
                        }`}
                      >
                        {inq.emailStatus}
                      </span>
                    </td>
                    <td role="cell" data-label="Action">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => openDetail(inq)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request Lifecycle Legend */}
      <div className="admin-card" style={{ padding: '16px 20px' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>
          Request Lifecycle
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {availableStatuses.map((s) => (
            <span key={s} className={`badge ${badgeForStatus(s)}`}>
              {formatInquiryStatusLabel(s)}
            </span>
          ))}
        </div>
      </div>

      {selected && (
        <div className="admin-drawer-backdrop" onClick={() => setSelected(null)}>
          <div className="admin-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Request details">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span className="badge badge--orange" style={{ marginBottom: 6 }}>
                  {selected.referenceId}
                </span>
                <h2 style={{ fontSize: '1.2rem' }}>{selected.fullName}</h2>
              </div>
              <button type="button" aria-label="Close editor" className="btn btn--ghost btn--sm" onClick={() => setSelected(null)}>
                <IconClose size={18} />
              </button>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: '#F8FAFC', border: '1px solid var(--border-silver)', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              {selected.serviceTitle && <div><strong>Service:</strong> {selected.serviceTitle}</div>}
              {selected.eventTitle && <div><strong>Event:</strong> {selected.eventTitle}</div>}
              {selected.preferredDate && (
                <div>
                  <strong>Preferred schedule:</strong> {selected.preferredDate} · {selected.preferredTime}
                </div>
              )}
              <div style={{ paddingTop: 6, borderTop: '1px solid var(--border-silver)' }}>
                <strong>Message:</strong>
                <p style={{ marginTop: 4, lineHeight: 1.55 }}>{selected.message}</p>
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="admininquiries-status">Status</label>
              <select id="admininquiries-status"
                className="field__control"
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value as InquiryStatus)}
              >
                {availableStatuses.map((s) => (
                  <option key={s} value={s}>
                    {formatInquiryStatusLabel(s)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="admininquiries-internal-follow-up-notes">Internal follow-up notes</label>
              <textarea id="admininquiries-internal-follow-up-notes"
                className="field__control"
                rows={4}
                placeholder="Log phone calls, quote references, or team follow-ups…"
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
              />
            </div>

            <div className="admin-inquiry-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                className="btn btn--primary"
                disabled={saving}
                onClick={() => void handleSave()}
              >
                {saving ? 'Saving…' : 'Save Status'}
              </button>

              {inquiryType === 'booking' && draftStatus !== 'confirmed' && (
                <button
                  type="button"
                  className="btn btn--glass"
                  disabled={saving}
                  onClick={() => void handleSave('confirmed')}
                >
                  <IconCheck size={16} />
                  <span>Confirm Appointment</span>
                </button>
              )}
            </div>

            <div style={{ paddingTop: 14, borderTop: '1px solid var(--border-silver)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <strong style={{ fontSize: '0.88rem' }}>Email notification</strong>
                <span
                  className={`badge ${
                    selected.emailStatus === 'sent'
                      ? 'badge--green'
                      : selected.emailStatus === 'failed'
                      ? 'badge--red'
                      : 'badge--slate'
                  }`}
                >
                  {selected.emailStatus}
                </span>
              </div>
              {selected.emailStatus === 'pending' && (
                <p className="field__hint">Check the recipient inbox for this reference before retrying to avoid duplicate emails. Initial public delivery is not independently verified in Admin.</p>
              )}
              {selected.emailLastError && (
                <p className="field__hint">{selected.emailLastError}</p>
              )}
              <button
                type="button"
                className="btn btn--glass btn--sm"
                style={{ width: 'fit-content' }}
                disabled={retrying || selected.emailStatus === 'sent'}
                onClick={() => void handleRetryEmail()}
              >
                <IconRefresh size={14} />
                <span>{retrying ? 'Retrying…' : 'Retry Notification Email'}</span>
              </button>
              {selected.emailStatus !== 'sent' && (
                <button type="button" className="btn btn--glass btn--sm" style={{ width: 'fit-content' }}
                  disabled={saving || retrying} onClick={() => void handleMarkEmailReceived()}>
                  <IconCheck size={14} />
                  <span>Mark Email Received (after inbox check)</span>
                </button>
              )}
            </div>

            {feedback && (
              <div className="badge badge--green" style={{ width: 'fit-content', padding: '8px 12px' }}>
                {feedback}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
