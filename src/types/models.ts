export type VisibilityStatus = 'published' | 'hidden' | 'draft' | 'archived';

export type InquiryType = 'general' | 'service' | 'booking';

export type InquiryStatus = 'new' | 'in_review' | 'contacted' | 'confirmed' | 'closed';

export type EmailDeliveryStatus = 'pending' | 'sent' | 'failed';

export type ServiceIconKey =
  | 'gifts'
  | 'artist'
  | 'promotions'
  | 'table_booking'
  | 'consultancy'
  | 'events'
  | 'strategy'
  | 'growth';

export interface MediaDocument {
  id: string;
  name: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  dataUrl: string; // Compressed Base64 string stored in separate /media Firestore doc
  entityType: 'service' | 'event' | 'banner' | 'site';
  entityId: string;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  shortDescription: string;
  overview: string;
  highlights: string[];
  deliverables: string[];
  iconKey: ServiceIconKey;
  iconMediaId?: string; // Optional animated GIF in /media; empty string restores the built-in icon.
  coverMediaId?: string;
  coverFallbackKey?: string;
  coverVideoUrl?: string; // Optional safe local (/Gifts.mp4) or https:// direct .mp4/.webm URL; empty string disables video.
  galleryMediaIds: string[];
  galleryFallbackKeys: string[];
  visibility: 'published' | 'hidden';
  displayOrder: number;
  accentTone: 'peach' | 'lavender' | 'ice' | 'orange';
  updatedAt: string;
}

export interface EventItem {
  id: string;
  isDemo?: boolean; // Local sample, never used for public bookings.
  title: string;
  summary: string;
  eventDate: string; // ISO YYYY-MM-DD
  eventTime: string; // e.g., "18:30"
  location: string;
  category: string;
  coverMediaId?: string;
  coverFallbackKey?: string;
  visibility: 'published' | 'draft' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface HeroBanner {
  id: string;
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  captionTitle: string;
  captionSubtitle: string;
  coverMediaId?: string;
  coverFallbackKey: string;
  visibility: 'published' | 'hidden';
  displayOrder: number;
  updatedAt: string;
}

export interface InquiryRecord {
  id: string;
  referenceId: string; // e.g. REQ-20261219-A4F2
  type: InquiryType;
  fullName: string;
  phone: string;
  email: string;
  serviceId?: string;
  serviceTitle?: string;
  eventId?: string;
  eventTitle?: string;
  preferredDate?: string;
  preferredTime?: string;
  message: string;
  status: InquiryStatus;
  internalNotes: string;
  emailStatus: EmailDeliveryStatus;
  emailLastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CoreValueItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'strategy' | 'growth' | 'events' | 'consultancy';
}

export interface SiteSettings {
  companyName: string;
  tagline?: string;
  phone: string;
  email: string;
  address: string;
  businessHours: string;
  mapEmbedUrl: string;
  aboutHeading: string;
  aboutBody: string;
  aboutHighlightTitle: string;
  aboutHighlightText: string;
  visionTitle: string;
  visionText: string;
  missionTitle: string;
  missionText: string;
  coreValues: CoreValueItem[];
  notificationEmail: string;
  updatedAt: string;
}

export interface InquiryFormInput {
  type: InquiryType;
  fullName: string;
  phone: string;
  email: string;
  serviceId?: string;
  serviceTitle?: string;
  eventId?: string;
  eventTitle?: string;
  preferredDate?: string;
  preferredTime?: string;
  message: string;
  website?: string; // honeypot
}
