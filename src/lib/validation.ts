import type { InquiryFormInput } from '../types/models';

export interface InquiryValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  serviceId?: string;
  eventOrService?: string;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInquiryForm(input: InquiryFormInput): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  } else if (input.fullName.trim().length > 120) {
    errors.fullName = 'Name must be 120 characters or fewer.';
  }

  const digits = (input.phone || '').replace(/[^\d]/g, '');
  if (!input.phone || digits.length < 7 || digits.length > 15) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!input.email || !EMAIL_RE.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.type === 'service' && !input.serviceId) {
    errors.serviceId = 'Please select a published service.';
  }

  if (input.type === 'booking') {
    if (!input.serviceId && !input.eventId) {
      errors.eventOrService = 'Please select a service or upcoming event.';
    }
    if (!input.preferredDate) {
      errors.preferredDate = 'Please select your preferred date.';
    }
    if (!input.preferredTime) {
      errors.preferredTime = 'Please select your preferred time.';
    }
  }

  if (!input.message || input.message.trim().length < 5) {
    errors.message = 'Please share a brief message or requirement (at least 5 characters).';
  } else if (input.message.trim().length > 2000) {
    errors.message = 'Message must be 2,000 characters or fewer.';
  }

  return errors;
}

export function generateReferenceId(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `REQ-${y}${m}${d}-${suffix}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
