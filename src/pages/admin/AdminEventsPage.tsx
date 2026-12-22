import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { compressImageToBase64, type CompressedImageResult } from '../../lib/imageCompressor';
import { normalizeEventTime } from '../../lib/events';
import { deleteEvent, saveEvent } from '../../lib/repository';
import {
  IconClose,
  IconEdit,
  IconPlus,
  IconTrash,
  IconUpload,
} from '../../components/icons/BrandIcons';
import type { EventItem } from '../../types/models';

const EMPTY_EVENT: EventItem = {
  id: '',
  title: '',
  summary: '',
  eventDate: '',
  eventTime: '18:00',
  location: '',
  category: 'Corporate Event',
  coverFallbackKey: 'hero-gala',
  visibility: 'draft',
  createdAt: '',
  updatedAt: '',
};

export const AdminEventsPage: React.FC = () => {
  const { allEvents, eventToday, refreshAdmin, resolveImage } = useData();
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cover, setCover] = useState<CompressedImageResult | null>(null);

  const closeEditor = () => {
    if (saving || uploading) return;
    setCover(null);
    setError(null);
    setEditing(null);
  };
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      setUploading(true);
      setError(null);
      setCover(await compressImageToBase64(file, { maxBytes: 350_000 }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || saving) return;
    if (!editing || !editing.title.trim() || !editing.eventDate) {
      setError('Event title and date are required.');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await saveEvent(editing, cover ?? undefined);
      await refreshAdmin();
      setCover(null);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this event record permanently?')) return;
    try {
      setError(null);
      setDeleting(id);
      await deleteEvent(id);
      await refreshAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete event.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-card">
        <div className="admin-toolbar" style={{ justifyContent: 'space-between' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Only upcoming <strong>published</strong> events appear on Home and in booking.
            Times are in IST. Published events become inactive at midnight after their event date.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => {
              setCover(null);
              setEditing({ ...EMPTY_EVENT });
              setError(null);
            }}
          >
            <IconPlus size={15} />
            <span>Add Event</span>
          </button>
        </div>

        {!editing && error && <p role="alert" className="field__error">{error}</p>}
        {allEvents.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '24px 0' }}>
            No upcoming events created yet. Click <strong>Add Event</strong> when you have an
            approved event to announce.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Event</th>
                  <th scope="col" role="columnheader">Date &amp; Time</th>
                  <th scope="col" role="columnheader">Location</th>
                  <th scope="col" role="columnheader">Status</th>
                  <th scope="col" role="columnheader">Actions</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {allEvents.map((evt) => (
                  <tr role="row" key={evt.id}>
                    <td role="cell" data-label="Event">
                      <strong style={{ color: 'var(--text-primary)' }}>{evt.title}</strong>
                    </td>
                    <td role="cell" data-label="Date &amp; Time">
                      {evt.eventDate} · {evt.eventTime}
                    </td>
                    <td role="cell" data-label="Location">{evt.location}</td>
                    <td role="cell" data-label="Status">
                      <span
                        className={`badge ${
                          evt.visibility === 'published' && evt.eventDate >= eventToday
                            ? 'badge--green'
                            : evt.visibility === 'archived' || evt.visibility === 'published'
                            ? 'badge--slate'
                            : 'badge--amber'
                        }`}
                      >
                        {evt.visibility === 'published' && evt.eventDate < eventToday ? 'Inactive' : evt.visibility}
                      </span>
                    </td>
                    <td role="cell" data-label="Actions">
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn--glass btn--sm"
                          onClick={() => {
                            setCover(null);
                            setEditing({ ...evt });
                            setError(null);
                          }}
                        >
                          <IconEdit size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          aria-label={`Delete ${evt.title}`}
                          disabled={deleting !== null}
                          onClick={() => void handleDelete(evt.id)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="admin-drawer-backdrop" onClick={closeEditor}>
          <div className="admin-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit event">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1.2rem' }}>{editing.id ? 'Edit Event' : 'Add Upcoming Event'}</h2>
              <button type="button" aria-label="Close event editor" className="btn btn--ghost btn--sm" onClick={closeEditor} disabled={uploading || saving}>
                <IconClose size={18} />
              </button>
            </div>

            {editing.isDemo && <p>This is a local sample and will not accept bookings.</p>}
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field__label" htmlFor="event-title">Event title *</label>
                <input
                  id="event-title"
                  type="text"
                  required
                  className="field__control"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field__label" htmlFor="event-date">Date *</label>
                  <input
                    id="event-date"
                    type="date"
                    required
                    className="field__control"
                    value={editing.eventDate}
                    onChange={(e) => setEditing({ ...editing, eventDate: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="event-start-time">Start time (IST)</label>
                  <input
                    id="event-start-time"
                    type="time"
                    required={editing.visibility === 'published'}
                    className="field__control"
                    value={normalizeEventTime(editing.eventTime) ?? ''}
                    onChange={(e) => setEditing({ ...editing, eventTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminevents-location-venue">Location / venue</label>
                <input id="adminevents-location-venue"
                  type="text"
                  className="field__control"
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field__label" htmlFor="adminevents-category">Category</label>
                  <input id="adminevents-category"
                    type="text"
                    className="field__control"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="event-visibility">Visibility</label>
                  <select
                    id="event-visibility"
                    className="field__control"
                    value={editing.visibility}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        visibility: e.target.value as 'published' | 'draft' | 'archived',
                      })
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminevents-summary">Summary</label>
                <textarea id="adminevents-summary"
                  className="field__control"
                  rows={3}
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="event-cover">Cover image</label>
                <img
                  src={cover?.dataUrl ?? resolveImage(editing.coverMediaId, editing.coverFallbackKey)}
                  alt="Event preview"
                  style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border-silver)' }}
                />
                <label className="btn btn--glass btn--sm" style={{ width: 'fit-content', cursor: 'pointer' }}>
                  <IconUpload size={15} />
                  <span>{uploading ? 'Preparing image...' : 'Upload Cover Image'}</span>
                  <input id="event-cover" type="file" accept="image/*" hidden onChange={handleUploadImage} disabled={uploading || saving} />
                </label>
                {cover && <p role="status">{cover.name} selected. Click Save Event to apply.</p>}
              </div>

              {error && <div role="alert" className="field__error">{error}</div>}

              <div className="admin-editor-actions" style={{ display: 'flex', gap: 10, paddingTop: 8 }}>
                <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
                  {saving ? 'Saving…' : 'Save Event'}
                </button>
                <button type="button" className="btn btn--glass" onClick={closeEditor} disabled={uploading || saving}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
