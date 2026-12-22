import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fetchSettings, fetchInquiries, submitInquiry, saveSettings } from '../lib/repository';
import { SEED_SETTINGS } from '../lib/seedData';
import { publicPhoneHref } from '../lib/publicContact';
import type { InquiryFormInput } from '../types/models';

const base: InquiryFormInput = {
  type: 'general', fullName: 'Test Visitor', phone: '9000000000',
  email: 'visitor@example.test', message: 'Synthetic testing only.',
};

beforeEach(() => localStorage.clear());

describe('Trance FormSubmit inquiry routing (mocked network only)', () => {
  it('migrates old contact placeholders and preserves later admin edits', async () => {
    localStorage.setItem('trance_settings_v1', JSON.stringify({
      ...SEED_SETTINGS, phone: 'Approved business phone (update in Admin)',
      email: 'contact@tranceevents.com', notificationEmail: 'contact@tranceevents.com',
      address: 'Existing address',
    }));
    const settings = await fetchSettings();
    expect(settings.phone).toBe('+91 9768585650');
    expect(publicPhoneHref(settings.phone)).toBe('tel:+919768585650');
    expect(settings.email).toBe('enquiry@tranceevetns.com');
    expect(settings.notificationEmail).toBe('tranceevents@gmail.com');
    expect(settings.address).toBe('Existing address');
    await saveSettings({ ...settings, notificationEmail: 'admin@example.test' });
    expect((await fetchSettings()).notificationEmail).toBe('admin@example.test');
  });

  it('replaces the old address and blank map with the supplied Pune embed', async () => {
    localStorage.setItem('trance_settings_v1', JSON.stringify({
      ...SEED_SETTINGS, address: 'Approved office address (update in Admin Settings)', mapEmbedUrl: '',
    }));
    const settings = await fetchSettings();
    expect(settings.address).toBe('Pune, Maharashtra 411001');
    expect(settings.mapEmbedUrl).toBe(SEED_SETTINGS.mapEmbedUrl);
    expect(settings.mapEmbedUrl).toContain('https://www.google.com/maps/embed?pb=');
    await saveSettings({ ...settings, address: 'Updated address', mapEmbedUrl: '' });
    expect((await fetchSettings()).address).toBe('Updated address');
    expect((await fetchSettings()).mapEmbedUrl).toBe('');
  });
  it.each([
    ['general', {}],
    ['service', { serviceId: 'svc-gifts', serviceTitle: 'Gifts' }],
    ['booking', { eventId: 'event-1', eventTitle: 'Conference', preferredDate: '2027-01-15', preferredTime: '10:00 AM' }],
    ['booking', { serviceId: 'svc-promotions', serviceTitle: 'Promotions', preferredDate: '2027-01-16', preferredTime: '11:00 AM' }],
  ] as const)('routes %s to the recipient in table format after saving', async (type, fields) => {
    const settings = await fetchSettings();
    const request = vi.mocked(fetch);
    request.mockImplementationOnce(async (url, init) => {
      expect(String(url)).toBe('https://formsubmit.co/ajax/tranceevents@gmail.com');
      expect(init?.method).toBe('POST');
      const body = JSON.parse(String(init?.body));
      expect(body._template).toBe('table');
      expect(body.email).toBe(base.email);
      expect(body._replyto).toBe(base.email);
      expect(body.Message).toBe(base.message);
      expect(body._subject).toContain(body.Reference);
      expect((await fetchInquiries())[0].referenceId).toBe(body.Reference);
      if ('serviceTitle' in fields) expect(body.Service).toBe(fields.serviceTitle);
      if ('eventTitle' in fields) expect(body.Event).toBe(fields.eventTitle);
      if ('preferredDate' in fields) expect(body['Preferred Date']).toBe(fields.preferredDate);
      if ('preferredTime' in fields) expect(body['Preferred Time (IST)']).toBe(fields.preferredTime);
      return new Response(JSON.stringify({ success: 'true', message: 'Form submitted successfully.' }), { status: 200 });
    });
    const result = await submitInquiry({ ...base, type, ...fields }, settings.notificationEmail);
    expect(result.emailStatus).toBe('sent');
    expect(request).toHaveBeenCalledTimes(1);
    expect(await fetchInquiries()).toHaveLength(1);
  });

  it.each([
    [{ success: 'true', message: 'Check your email to activate the form.' }, 'pending'],
    [{ success: 'false', message: 'Request rejected' }, 'failed'],
    [{ message: 'Unknown reply' }, 'failed'],
  ] as const)('does not falsely mark unconfirmed provider response as sent', async (body, status) => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify(body), { status: 200 }));
    const result = await submitInquiry(base, 'tranceevents@gmail.com');
    expect(result.emailStatus).toBe(status);
    expect((await fetchInquiries())[0].emailStatus).toBe(status);
    expect(await fetchInquiries()).toHaveLength(1);
  });

  it('retains a single saved inquiry when network acceptance is unknown', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('network unavailable'));
    const result = await submitInquiry(base, 'tranceevents@gmail.com');
    expect(result.emailStatus).toBe('pending');
    expect(await fetchInquiries()).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('does not send a request to an invalid recipient', async () => {
    const result = await submitInquiry(base, 'https://example.test');
    expect(result.emailStatus).toBe('pending');
    expect(fetch).not.toHaveBeenCalled();
    expect(await fetchInquiries()).toHaveLength(1);
  });
});
