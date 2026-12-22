import { ADMIN_WORKSPACE } from '../../lib/adminRoutes';
import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { formatInquiryStatusLabel } from '../../lib/repository';
import {
  IconAppointment,
  IconArrowRight,
  IconCalendar,
  IconContact,
  IconInbox,
  ServiceIcon,
} from '../../components/icons/BrandIcons';

function statusBadgeClass(status: string): string {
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

export const AdminOverviewPage: React.FC = () => {
  const { inquiries, allServices, allEvents } = useData();

  const generalCount = inquiries.filter((i) => i.type === 'general').length;
  const serviceCount = inquiries.filter((i) => i.type === 'service').length;
  const bookingCount = inquiries.filter((i) => i.type === 'booking').length;
  const publishedServicesCount = allServices.filter((s) => s.visibility === 'published').length;
  const publishedEventsCount = allEvents.filter((e) => e.visibility === 'published').length;
  const failedEmails = inquiries.filter((i) => i.emailStatus === 'failed').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="admin-stats-grid">
        <div className="admin-stat">
          <div className="admin-stat__label">
            <span>General Inquiries</span>
            <IconContact size={18} />
          </div>
          <div className="admin-stat__value">{generalCount}</div>
          <div className="admin-stat__meta">Live count from records</div>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__label">
            <span>Service Inquiries</span>
            <IconInbox size={18} />
          </div>
          <div className="admin-stat__value">{serviceCount}</div>
          <div className="admin-stat__meta">{publishedServicesCount} published services</div>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__label">
            <span>Booking Requests</span>
            <IconAppointment size={18} />
          </div>
          <div className="admin-stat__value">{bookingCount}</div>
          <div className="admin-stat__meta">Pending confirmation handled by team</div>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__label">
            <span>Upcoming Events</span>
            <IconCalendar size={18} />
          </div>
          <div className="admin-stat__value">{publishedEventsCount}</div>
          <div className="admin-stat__meta">
            {failedEmails > 0 ? `${failedEmails} email(s) flagged for retry` : `${allEvents.length} total event record(s)`}
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-heading" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1.05rem' }}>Recent Inquiries</h2>
          <Link to={`${ADMIN_WORKSPACE}/inquiries/booking`} className="btn btn--ghost btn--sm">
            <span>Open Booking Queue</span>
            <IconArrowRight size={14} />
          </Link>
        </div>

        {inquiries.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '16px 0' }}>
            No inquiries received yet. Submissions from the public Contact page will appear here
            automatically.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Reference</th>
                  <th scope="col" role="columnheader">Type</th>
                  <th scope="col" role="columnheader">Customer</th>
                  <th scope="col" role="columnheader">Status</th>
                  <th scope="col" role="columnheader">Email</th>
                  <th scope="col" role="columnheader">Action</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {inquiries.slice(0, 6).map((inq) => (
                  <tr role="row" key={inq.id}>
                    <td role="cell" data-label="Reference" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{inq.referenceId}</td>
                    <td role="cell" data-label="Type" style={{ textTransform: 'capitalize' }}>{inq.type}</td>
                    <td role="cell" data-label="Customer">{inq.fullName}</td>
                    <td role="cell" data-label="Status">
                      <span className={`badge ${statusBadgeClass(inq.status)}`}>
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
                      <Link
                        to={`${ADMIN_WORKSPACE}/inquiries/${inq.type}`}
                        style={{ color: 'var(--brand-accessible)', fontWeight: 600 }}
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <h2 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Content Shortcuts</h2>
        <div className="admin-shortcuts" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link to={`${ADMIN_WORKSPACE}/services`} className="btn btn--glass btn--sm">
            <ServiceIcon iconKey="consultancy" size={16} />
            <span>Manage Services</span>
          </Link>
          <Link to={`${ADMIN_WORKSPACE}/events`} className="btn btn--glass btn--sm">
            <IconCalendar size={16} />
            <span>Manage Events</span>
          </Link>
          <Link to={`${ADMIN_WORKSPACE}/banners`} className="btn btn--glass btn--sm">
            <span>Manage Hero Banners</span>
          </Link>
          <Link to={`${ADMIN_WORKSPACE}/inquiries/booking`} className="btn btn--primary btn--sm">
            <span>Review Bookings</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
