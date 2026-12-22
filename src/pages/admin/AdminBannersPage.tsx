import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { compressImageToBase64 } from '../../lib/imageCompressor';
import { deleteBanner, saveBanner, saveMediaDocument } from '../../lib/repository';
import {
  IconClose,
  IconEdit,
  IconPlus,
  IconTrash,
  IconUpload,
} from '../../components/icons/BrandIcons';
import type { HeroBanner } from '../../types/models';

const EMPTY_BANNER: HeroBanner = {
  id: '',
  eyebrow: 'Business Consultancy & Event Management',
  headingLine1: '',
  headingLine2: '',
  subheadline: '',
  primaryCtaLabel: 'Explore Services',
  primaryCtaTo: '/services',
  secondaryCtaLabel: 'Get in Touch',
  secondaryCtaTo: '/contact',
  captionTitle: '',
  captionSubtitle: '',
  coverFallbackKey: 'hero-summit',
  visibility: 'published',
  displayOrder: 1,
  updatedAt: '',
};

export const AdminBannersPage: React.FC = () => {
  const { allBanners, refreshAdmin, resolveImage } = useData();
  const [editing, setEditing] = useState<HeroBanner | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      setUploading(true);
      setError(null);
      const compressed = await compressImageToBase64(file);
      const media = await saveMediaDocument({
        ...compressed,
        entityType: 'banner',
        entityId: editing.id || 'banner-new',
      });
      setEditing({ ...editing, coverMediaId: media.id });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload banner image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.headingLine1.trim()) {
      setError('Primary heading line is required.');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await saveBanner(editing);
      await refreshAdmin();
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this hero banner slide?')) return;
    await deleteBanner(id);
    await refreshAdmin();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-card">
        <div className="admin-toolbar" style={{ justifyContent: 'space-between' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Manage dynamic hero slides shown on the public Home page.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => {
              setEditing({ ...EMPTY_BANNER, displayOrder: allBanners.length + 1 });
              setError(null);
            }}
          >
            <IconPlus size={15} />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Slide</th>
                <th>Order</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allBanners.map((b) => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={resolveImage(b.coverMediaId, b.coverFallbackKey)}
                        alt=""
                        style={{ width: 64, height: 38, borderRadius: 6, objectFit: 'cover' }}
                      />
                      <div>
                        <strong style={{ color: 'var(--text-primary)', display: 'block' }}>
                          {b.headingLine1} {b.headingLine2}
                        </strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {b.eyebrow}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>{b.displayOrder}</td>
                  <td>
                    <span className={`badge ${b.visibility === 'published' ? 'badge--green' : 'badge--slate'}`}>
                      {b.visibility}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn--glass btn--sm"
                        onClick={() => {
                          setEditing({ ...b });
                          setError(null);
                        }}
                      >
                        <IconEdit size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        aria-label="Delete slide"
                        onClick={() => void handleDelete(b.id)}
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
      </div>

      {editing && (
        <div className="admin-drawer-backdrop" onClick={() => setEditing(null)}>
          <div className="admin-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit hero banner">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1.2rem' }}>{editing.id ? 'Edit Hero Slide' : 'Add Hero Slide'}</h2>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>
                <IconClose size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field__label">Eyebrow text</label>
                <input
                  type="text"
                  className="field__control"
                  value={editing.eyebrow}
                  onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label">Heading line 1 *</label>
                <input
                  type="text"
                  required
                  className="field__control"
                  value={editing.headingLine1}
                  onChange={(e) => setEditing({ ...editing, headingLine1: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label">Heading line 2 (orange highlight)</label>
                <input
                  type="text"
                  className="field__control"
                  value={editing.headingLine2}
                  onChange={(e) => setEditing({ ...editing, headingLine2: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label">Subheadline</label>
                <textarea
                  className="field__control"
                  rows={3}
                  value={editing.subheadline}
                  onChange={(e) => setEditing({ ...editing, subheadline: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field__label">Caption title</label>
                  <input
                    type="text"
                    className="field__control"
                    value={editing.captionTitle}
                    onChange={(e) => setEditing({ ...editing, captionTitle: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field__label">Display order</label>
                  <input
                    type="number"
                    min={1}
                    className="field__control"
                    value={editing.displayOrder}
                    onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) || 1 })}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field__label">Caption subtitle</label>
                <input
                  type="text"
                  className="field__control"
                  value={editing.captionSubtitle}
                  onChange={(e) => setEditing({ ...editing, captionSubtitle: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label">Visibility</label>
                <select
                  className="field__control"
                  value={editing.visibility}
                  onChange={(e) => setEditing({ ...editing, visibility: e.target.value as 'published' | 'hidden' })}
                >
                  <option value="published">Published</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>

              <div className="field">
                <label className="field__label">Hero image (compressed Base64 in Firestore /media)</label>
                <img
                  src={resolveImage(editing.coverMediaId, editing.coverFallbackKey)}
                  alt="Hero preview"
                  style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border-silver)' }}
                />
                <label className="btn btn--glass btn--sm" style={{ width: 'fit-content', cursor: 'pointer' }}>
                  <IconUpload size={15} />
                  <span>{uploading ? 'Compressing…' : 'Upload Hero Image'}</span>
                  <input type="file" accept="image/*" hidden onChange={handleUploadImage} disabled={uploading} />
                </label>
              </div>

              {error && <div className="field__error">{error}</div>}

              <div style={{ display: 'flex', gap: 10, paddingTop: 8 }}>
                <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
                  {saving ? 'Saving…' : 'Save Slide'}
                </button>
                <button type="button" className="btn btn--glass" onClick={() => setEditing(null)}>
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
