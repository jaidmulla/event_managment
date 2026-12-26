import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import type { CompressedImageResult } from '../../lib/imageCompressor';
import { readServiceGif } from '../../lib/serviceGif';
import { compressImageToBase64 } from '../../lib/imageCompressor';
import { deleteService, saveMediaDocument, saveService } from '../../lib/repository';
import { SERVICE_VIDEO_PRESETS, isSafeServiceVideoUrl, resolveServiceVideoUrl } from '../../lib/serviceVideo';
import { slugify } from '../../lib/validation';
import {
  IconAlert,
  IconClose,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
  ServiceIcon,
} from '../../components/icons/BrandIcons';
import type { ServiceIconKey, ServiceItem } from '../../types/models';

const EMPTY_SERVICE: ServiceItem = {
  id: '',
  slug: '',
  title: '',
  tagline: '',
  shortDescription: '',
  overview: '',
  highlights: [],
  deliverables: [],
  iconKey: 'consultancy',
  coverFallbackKey: 'hero-consultancy',
  galleryMediaIds: [],
  galleryFallbackKeys: ['hero-consultancy'],
  visibility: 'published',
  displayOrder: 1,
  accentTone: 'peach',
  updatedAt: '',
};

export const AdminServicesPage: React.FC = () => {
  const { allServices, refreshAdmin, resolveImage, mediaMap, adminContentReady, error: dataError } = useData();
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [highlightsText, setHighlightsText] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [gifReading, setGifReading] = useState(false);
  const [pendingGif, setPendingGif] = useState<CompressedImageResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = allServices.filter((s) => {
    const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase());
    const matchesVis = visibilityFilter === 'all' || s.visibility === visibilityFilter;
    return matchesSearch && matchesVis;
  });

  const openEditor = (svc?: ServiceItem) => {
    const target = svc
      ? { ...svc, coverVideoUrl: resolveServiceVideoUrl(svc) }
      : { ...EMPTY_SERVICE, coverVideoUrl: '', displayOrder: allServices.length + 1 };
    setEditing(target);
    setPendingGif(null);
    setHighlightsText(target.highlights.join('\n'));
    setDeliverablesText(target.deliverables.join('\n'));
    setError(null);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      setUploading(true);
      setError(null);
      const compressed = await compressImageToBase64(file);
      const media = await saveMediaDocument({
        ...compressed,
        entityType: 'service',
        entityId: editing.id || slugify(editing.title || 'service'),
      });
      setEditing({ ...editing, coverMediaId: media.id });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress and store image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleUploadGif = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setGifReading(true);
    setError(null);
    try {
      setPendingGif(await readServiceGif(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load GIF.');
    } finally {
      setGifReading(false);
    }
  };

  const currentGif = pendingGif?.dataUrl || (editing?.iconMediaId ? mediaMap[editing.iconMediaId]?.dataUrl : undefined);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || uploading || gifReading) return;
    if (!editing || !editing.title.trim()) {
      setError('Service title is required.');
      return;
    }
    const videoUrl = (editing.coverVideoUrl ?? '').trim();
    if (videoUrl && !isSafeServiceVideoUrl(videoUrl)) {
      setError('Cover video must be a local path like /Gifts.mp4 or a direct https:// .mp4/.webm URL.');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await saveService({
        ...editing,
        slug: editing.slug.trim() || slugify(editing.title),
        coverVideoUrl: videoUrl,
        highlights: highlightsText.split('\n').map((l) => l.trim()).filter(Boolean),
        deliverables: deliverablesText.split('\n').map((l) => l.trim()).filter(Boolean),
      }, pendingGif ?? undefined);
      await refreshAdmin();
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this service permanently?')) return;
    await deleteService(id);
    await refreshAdmin();
  };

  if (!adminContentReady) {
    return <div className="admin-card" role="status" style={{ padding: 24 }}>
      {dataError ? <><p>{dataError}</p><button type="button" className="btn btn--glass btn--sm" onClick={() => void refreshAdmin()}>Retry loading services</button></> : 'Loading services and media...'}
    </div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-banner-notice">
        <IconAlert size={18} style={{ color: 'var(--brand-accessible)', flexShrink: 0 }} />
        <div>
          <strong>Table Booking remains hidden at launch.</strong> Hidden services are excluded from
          the public Services page, navigation, detail routes, and inquiry selectors until published
          by an admin.
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-toolbar" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, flex: 1 }}>
            <div style={{ position: 'relative', minWidth: 220, flex: '0 1 280px' }}>
              <IconSearch
                size={16}
                className="sr-only"
              />
              <input
                type="search"
                className="field__control"
                placeholder="Search by title…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter by visibility"
              className="field__control"
              style={{ width: 'auto', minWidth: 150 }}
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as 'all' | 'published' | 'hidden')}
            >
              <option value="all">All visibility</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          <button type="button" className="btn btn--primary btn--sm" onClick={() => openEditor()}>
            <IconPlus size={15} />
            <span>Add Service</span>
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table" role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Service</th>
                <th scope="col" role="columnheader">Slug</th>
                <th scope="col" role="columnheader">Visibility</th>
                <th scope="col" role="columnheader">Order</th>
                <th scope="col" role="columnheader">Actions</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {filtered.map((svc) => (
                <tr role="row" key={svc.id}>
                  <td role="cell" data-label="Service">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={resolveImage(svc.coverMediaId, svc.coverFallbackKey)}
                        alt=""
                        style={{ width: 42, height: 32, borderRadius: 6, objectFit: 'cover' }}
                      />
                      <strong style={{ color: 'var(--text-primary)' }}>{svc.title}</strong>
                    </div>
                  </td>
                  <td role="cell" data-label="Slug">/services/{svc.slug}</td>
                  <td role="cell" data-label="Visibility">
                    <span className={`badge ${svc.visibility === 'published' ? 'badge--green' : 'badge--slate'}`}>
                      {svc.visibility === 'published' ? 'Published' : 'Hidden'}
                    </span>
                  </td>
                  <td role="cell" data-label="Order">{svc.displayOrder}</td>
                  <td role="cell" data-label="Actions">
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn--glass btn--sm"
                        onClick={() => openEditor(svc)}
                      >
                        <IconEdit size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        aria-label={`Delete ${svc.title}`}
                        onClick={() => void handleDelete(svc.id)}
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
        <div className="admin-drawer-backdrop" onClick={() => { if (!saving && !uploading && !gifReading) setEditing(null); }}>
          <div className="admin-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit service">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1.2rem' }}>{editing.id ? 'Edit Service' : 'Add Service'}</h2>
              <button type="button" aria-label="Close editor" className="btn btn--ghost btn--sm" onClick={() => { if (!saving && !uploading && !gifReading) setEditing(null); }}>
                <IconClose size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field__label" htmlFor="adminservices-service-title">Service title *</label>
                <input id="adminservices-service-title"
                  type="text"
                  required
                  className="field__control"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field__label" htmlFor="adminservices-url-slug">URL slug</label>
                  <input id="adminservices-url-slug"
                    type="text"
                    className="field__control"
                    placeholder="auto-generated"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="adminservices-display-order">Display order</label>
                  <input id="adminservices-display-order"
                    type="number"
                    min={1}
                    className="field__control"
                    value={editing.displayOrder}
                    onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) || 1 })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field__label" htmlFor="adminservices-visibility">Visibility</label>
                  <select id="adminservices-visibility"
                    className="field__control"
                    value={editing.visibility}
                    onChange={(e) => setEditing({ ...editing, visibility: e.target.value as 'published' | 'hidden' })}
                  >
                    <option value="published">Published</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="adminservices-icon-category">Icon category</label>
                  <select id="adminservices-icon-category"
                    className="field__control"
                    value={editing.iconKey}
                    onChange={(e) => setEditing({ ...editing, iconKey: e.target.value as ServiceIconKey })}
                  >
                    <option value="gifts">Gifts</option>
                    <option value="artist">Artist</option>
                    <option value="promotions">Promotions</option>
                    <option value="table_booking">Table Booking</option>
                    <option value="consultancy">Consultancy</option>
                    <option value="events">Events</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="service-gif">Animated service icon (GIF)</label>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <span className="icon-chip icon-chip--lg">
                    {currentGif ? <img src={currentGif} alt="Animated icon preview" style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 8 }} /> : <ServiceIcon iconKey={editing.iconKey} size={28} />}
                  </span>
                  <label className="btn btn--glass btn--sm" style={{ cursor: 'pointer' }}>
                    <IconUpload size={15} />
                    <span>{gifReading ? 'Reading GIF...' : 'Upload GIF'}</span>
                    <input id="service-gif" aria-label="Animated service icon (GIF)" type="file" accept=".gif,image/gif" hidden disabled={gifReading || uploading || saving} onChange={handleUploadGif} />
                  </label>
                  {(pendingGif || editing.iconMediaId) && <button type="button" className="btn btn--ghost btn--sm" disabled={gifReading || saving} onClick={() => { setPendingGif(null); setEditing({ ...editing, iconMediaId: '' }); }}>Remove GIF</button>}
                </div>
                <small style={{ color: 'var(--text-muted)' }}>GIF up to 5 MB, maximum 1024 × 1024 pixels. Animation is preserved. Save Service to publish your changes.</small>
                {pendingGif && <small>{pendingGif.name}</small>}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminservices-tagline">Tagline</label>
                <input id="adminservices-tagline"
                  type="text"
                  className="field__control"
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminservices-short-description">Short description</label>
                <textarea id="adminservices-short-description"
                  className="field__control"
                  rows={3}
                  value={editing.shortDescription}
                  onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminservices-detailed-overview">Detailed overview</label>
                <textarea id="adminservices-detailed-overview"
                  className="field__control"
                  rows={4}
                  value={editing.overview}
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminservices-highlights-one-per-line">Highlights (one per line)</label>
                <textarea id="adminservices-highlights-one-per-line"
                  className="field__control"
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminservices-deliverables-one-per-line">Deliverables (one per line)</label>
                <textarea id="adminservices-deliverables-one-per-line"
                  className="field__control"
                  rows={3}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field__label">Cover image (stored as compressed Base64 in Firestore /media)</label>
                <img
                  src={resolveImage(editing.coverMediaId, editing.coverFallbackKey)}
                  alt="Service preview"
                  style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border-silver)' }}
                />
                <label className="btn btn--glass btn--sm" style={{ width: 'fit-content', cursor: 'pointer' }}>
                  <IconUpload size={15} />
                  <span>{uploading ? 'Compressing & saving…' : 'Upload New Image'}</span>
                  <input type="file" accept="image/*" hidden onChange={handleUploadImage} disabled={uploading || gifReading || saving} />
                </label>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="adminservices-video-preset">Cover video (optional, dynamic)</label>
                <select
                  id="adminservices-video-preset"
                  className="field__control"
                  value={
                    SERVICE_VIDEO_PRESETS.some((p) => p.value === (editing.coverVideoUrl ?? ''))
                      ? (editing.coverVideoUrl ?? '')
                      : '__custom__'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== '__custom__') {
                      setEditing({ ...editing, coverVideoUrl: val });
                    }
                  }}
                >
                  {SERVICE_VIDEO_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                  {!SERVICE_VIDEO_PRESETS.some((p) => p.value === (editing.coverVideoUrl ?? '')) && (
                    <option value="__custom__">Custom URL</option>
                  )}
                </select>
                <input
                  id="adminservices-video-url"
                  type="text"
                  className="field__control"
                  placeholder="/Gifts.mp4 or https://.../video.mp4"
                  value={editing.coverVideoUrl ?? ''}
                  onChange={(e) => setEditing({ ...editing, coverVideoUrl: e.target.value })}
                />
                <small style={{ color: 'var(--text-muted)' }}>
                  Uses static files in <code>public/</code> (or direct https:// .mp4/.webm URL) — no Firebase Storage used. Leave blank to show the cover image only.
                </small>
                {(editing.coverVideoUrl ?? '').trim() && isSafeServiceVideoUrl(editing.coverVideoUrl ?? '') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                    <video
                      key={editing.coverVideoUrl}
                      src={(editing.coverVideoUrl ?? '').trim()}
                      muted
                      loop
                      playsInline
                      controls
                      preload="metadata"
                      style={{ width: '100%', maxHeight: 170, background: '#1C2128', border: '1px solid var(--border-silver)' }}
                    />
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      style={{ width: 'fit-content' }}
                      onClick={() => setEditing({ ...editing, coverVideoUrl: '' })}
                    >
                      Remove Video
                    </button>
                  </div>
                )}
              </div>

              {error && <div className="field__error">{error}</div>}

              <div className="admin-editor-actions" style={{ display: 'flex', gap: 10, paddingTop: 8 }}>
                <button type="submit" className="btn btn--primary" disabled={saving || uploading || gifReading}>
                  {saving ? 'Saving…' : 'Save Service'}
                </button>
                <button type="button" className="btn btn--glass" onClick={() => { if (!saving && !uploading && !gifReading) setEditing(null); }}>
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
