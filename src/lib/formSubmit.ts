import type { EmailDeliveryStatus, InquiryRecord } from '../types/models';

export type EmailDeliveryResult = { status: EmailDeliveryStatus; error?: string };

const labels = {
  general: 'General Inquiry',
  service: 'Service Inquiry',
  booking: 'Booking / Appointment Request',
} as const;

export async function sendInquiryViaFormSubmit(
  inquiry: InquiryRecord, notificationEmail: string
): Promise<EmailDeliveryResult> {
  const recipient = notificationEmail.trim();
  if (!/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(recipient)) {
    return { status: 'pending', error: 'A valid notification recipient is required in Admin Settings.' };
  }

  const type = labels[inquiry.type];
  const body: Record<string, string> = {
    _subject: 'Trance Events | ' + type + ' | ' + inquiry.referenceId,
    _template: 'table',
    _replyto: inquiry.email,
    _honey: '',
    Reference: inquiry.referenceId,
    'Inquiry Type': type,
    'Full Name': inquiry.fullName,
    Phone: inquiry.phone,
    email: inquiry.email,
    Message: inquiry.message,
    'Submitted At (IST)': new Date(inquiry.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  };
  if (inquiry.serviceTitle) body.Service = inquiry.serviceTitle;
  if (inquiry.eventTitle) body.Event = inquiry.eventTitle;
  if (inquiry.preferredDate) body['Preferred Date'] = inquiry.preferredDate;
  if (inquiry.preferredTime) body['Preferred Time (IST)'] = inquiry.preferredTime;
  if (typeof window !== 'undefined') body._url = window.location.origin + '/contact';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(recipient).replace('%40', '@'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    // A successful HTTP request alone does not prove an activated form or delivered email.
    if (!response.ok) return { status: 'failed', error: 'FormSubmit responded with HTTP ' + response.status + '.' };
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object') return { status: 'pending', error: 'FormSubmit response could not be verified. Check the inbox before retrying.' };
    const { success, message } = result as { success?: unknown; message?: unknown };
    if (typeof message === 'string' && /activat|confirm.*(?:email|form)|check.*(?:email|mailbox)|not.*verif/i.test(message)) {
      return { status: 'pending', error: 'FormSubmit may require recipient activation. Check the inbox and Spam before retrying.' };
    }
    if (success === true || success === 'true') return { status: 'sent' };
    return { status: 'failed', error: 'FormSubmit did not confirm acceptance. Check the recipient and inbox before retrying.' };
  } catch {
    return { status: 'pending', error: 'Email acceptance could not be verified. Check the inbox before retrying.' };
  } finally {
    clearTimeout(timeout);
  }
}
