import React, { useEffect, useState } from 'react';
import { useData } from '../../context/DataContext';
import { saveSettings } from '../../lib/repository';
import { IconCheck } from '../../components/icons/BrandIcons';
import type { SiteSettings } from '../../types/models';

export const AdminSettingsPage: React.FC = () => {
  const { settings, refreshAdmin } = useData();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSavedNotice(false);
      await saveSettings(form);
      await refreshAdmin();
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ fontSize: '1.1rem' }}>Business Contact &amp; Map</h2>
        <div className="form-grid-2">
          <div className="field">
            <label className="field__label">Company name</label>
            <input
              type="text"
              className="field__control"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label">Business phone</label>
            <input
              type="text"
              className="field__control"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label className="field__label">Public email</label>
            <input
              type="email"
              className="field__control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label">Notification recipient email (FormSubmit)</label>
            <input
              type="email"
              className="field__control"
              required
              value={form.notificationEmail}
              onChange={(e) => setForm({ ...form, notificationEmail: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label">Approved office address</label>
          <input
            type="text"
            className="field__control"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label className="field__label">Business hours</label>
            <input
              type="text"
              className="field__control"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label">Google Maps embed URL</label>
            <input
              type="url"
              className="field__control"
              placeholder="https://www.google.com/maps/embed?..."
              value={form.mapEmbedUrl}
              onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ fontSize: '1.1rem' }}>About, Vision &amp; Mission</h2>
        <div className="field">
          <label className="field__label">About heading</label>
          <input
            type="text"
            className="field__control"
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
          />
        </div>
        <div className="field">
          <label className="field__label">About description</label>
          <textarea
            className="field__control"
            rows={4}
            value={form.aboutBody}
            onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
          />
        </div>
        <div className="form-grid-2">
          <div className="field">
            <label className="field__label">Vision statement</label>
            <textarea
              className="field__control"
              rows={3}
              value={form.visionText}
              onChange={(e) => setForm({ ...form, visionText: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label">Mission statement</label>
            <textarea
              className="field__control"
              rows={3}
              value={form.missionText}
              onChange={(e) => setForm({ ...form, missionText: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
        {savedNotice && (
          <span className="badge badge--green">
            <IconCheck size={14} />
            Settings saved
          </span>
        )}
      </div>
    </form>
  );
};
