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
            <label className="field__label" htmlFor="adminsettings-company-name">Company name</label>
            <input id="adminsettings-company-name"
              type="text"
              className="field__control"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-tagline">Brand tagline</label>
            <input id="adminsettings-tagline"
              type="text"
              className="field__control"
              placeholder="You Dream It, We Do It."
              value={form.tagline ?? ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-business-phone">Business phone</label>
            <input id="adminsettings-business-phone"
              type="text"
              className="field__control"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-business-hours">Business hours</label>
            <input id="adminsettings-business-hours"
              type="text"
              className="field__control"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-public-email">Public email</label>
            <input id="adminsettings-public-email"
              type="email"
              className="field__control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-notification-recipient-email-formsubmit">Notification recipient email (FormSubmit)</label>
            <input id="adminsettings-notification-recipient-email-formsubmit"
              type="email"
              className="field__control"
              required
              value={form.notificationEmail}
              onChange={(e) => setForm({ ...form, notificationEmail: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="adminsettings-approved-office-address">Approved office address</label>
          <input id="adminsettings-approved-office-address"
            type="text"
            className="field__control"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="adminsettings-google-maps-embed-url">Google Maps embed URL</label>
          <input id="adminsettings-google-maps-embed-url"
            type="url"
            className="field__control"
            placeholder="https://www.google.com/maps/embed?..."
            value={form.mapEmbedUrl}
            onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
          />
        </div>
      </div>

      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ fontSize: '1.1rem' }}>About, Vision &amp; Mission</h2>
        <div className="field">
          <label className="field__label" htmlFor="adminsettings-about-heading">About heading</label>
          <input id="adminsettings-about-heading"
            type="text"
            className="field__control"
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="adminsettings-about-description">About description</label>
          <textarea id="adminsettings-about-description"
            className="field__control"
            rows={4}
            value={form.aboutBody}
            onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
          />
        </div>
        <div className="form-grid-2">
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-vision-statement">Vision statement</label>
            <textarea id="adminsettings-vision-statement"
              className="field__control"
              rows={3}
              value={form.visionText}
              onChange={(e) => setForm({ ...form, visionText: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adminsettings-mission-statement">Mission statement</label>
            <textarea id="adminsettings-mission-statement"
              className="field__control"
              rows={3}
              value={form.missionText}
              onChange={(e) => setForm({ ...form, missionText: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="admin-settings-actions" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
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
