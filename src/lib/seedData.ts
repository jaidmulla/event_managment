import type { HeroBanner, ServiceItem, SiteSettings } from '../types/models';

const NOW = new Date().toISOString();

export const SEED_BANNERS: HeroBanner[] = [
  {
    id: 'banner-strategic',
    eyebrow: 'Business Consultancy & Event Management',
    headingLine1: 'Strategic Solutions.',
    headingLine2: 'Exceptional Experiences.',
    subheadline:
      'Plan corporate events with Trance, from the initial brief to event-day coordination. Bring corporate gifting, live talent, and brand promotions together around one plan.',
    primaryCtaLabel: 'Explore Services',
    primaryCtaTo: '/services',
    secondaryCtaLabel: 'Get in Touch',
    secondaryCtaTo: '/contact',
    captionTitle: 'Executive Summits & Forums',
    captionSubtitle: 'Thoughtful planning from strategy brief to stage reveal.',
    coverFallbackKey: 'hero-summit',
    visibility: 'published',
    displayOrder: 1,
    updatedAt: NOW,
  },
  {
    id: 'banner-hospitality',
    eyebrow: 'Curated Gatherings & Launches',
    headingLine1: 'Precision Planning.',
    headingLine2: 'Unforgettable Presence.',
    subheadline:
      'Organising a product launch, summit, or corporate gala? We coordinate artists, stage requirements, and on-ground brand activities around your event schedule.',
    primaryCtaLabel: 'Request Consultation',
    primaryCtaTo: '/contact?type=booking',
    secondaryCtaLabel: 'View Services',
    secondaryCtaTo: '/services',
    captionTitle: 'Signature Brand Evenings',
    captionSubtitle: 'Seamless artist coordination and elevated guest journeys.',
    coverFallbackKey: 'hero-gala',
    visibility: 'published',
    displayOrder: 2,
    updatedAt: NOW,
  },
  {
    id: 'banner-consultancy',
    eyebrow: 'Advisory & Experiential Design',
    headingLine1: 'Clear Strategy.',
    headingLine2: 'Cohesive Brand Impact.',
    subheadline:
      'Create branded welcome kits, corporate hampers, and delegate gifts that suit your audience and occasion, with packaging and handover planned together.',
    primaryCtaLabel: 'Start an Inquiry',
    primaryCtaTo: '/contact?type=general',
    secondaryCtaLabel: 'Discover Gifts',
    secondaryCtaTo: '/services/gifts',
    captionTitle: 'Collaborative Strategy Studio',
    captionSubtitle: 'Tailored scopes built around approved objectives and timelines.',
    coverFallbackKey: 'hero-consultancy',
    visibility: 'published',
    displayOrder: 3,
    updatedAt: NOW,
  },
];

// Refresh only the exact legacy starter copy. Leave any admin-authored edit intact.
const LEGACY_BANNER_COPY: Readonly<Partial<Record<string, string>>> = {
  'banner-strategic': 'Partnering with ambitious brands to align strategic consultancy, corporate gifting, talent coordination, and memorable live experiences.',
  'banner-hospitality': 'From refined corporate networking receptions to high-impact brand activations, every detail is orchestrated with clarity and grace.',
  'banner-consultancy': 'We connect creative direction with disciplined execution so every campaign, gift hamper, and live moment serves your business goals.',
};

export function refreshDefaultBannerCopy(banner: HeroBanner): HeroBanner {
  if (LEGACY_BANNER_COPY[banner.id] !== banner.subheadline) return banner;
  const starter = SEED_BANNERS.find((item) => item.id === banner.id);
  return starter ? { ...banner, subheadline: starter.subheadline } : banner;
}

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'svc-gifts',
    slug: 'gifts',
    title: 'Gifts',
    tagline: 'Thoughtful corporate gifting that reflects your brand.',
    shortDescription:
      'Bespoke gifting hampers, executive welcome kits, and festive corporate collections crafted to build lasting client and team relationships.',
    overview:
      'Trance Events and Management curates distinctive corporate gifting programs designed around your occasion, brand identity, and recipient audience. From concept sourcing and sustainable packaging to personalized branding and scheduled delivery coordination, every hamper leaves a refined, memorable impression.',
    highlights: [
      'Custom-branded executive hampers and onboarding kits',
      'Seasonal, conference delegate, and milestone gifting collections',
      'Tasteful packaging with ribbon, monogram, and stationery styling',
      'Coordinated bulk dispatch planning for events and offices',
    ],
    deliverables: [
      'Curation & theme proposal aligned to your brief',
      'Sample approval and branding mockups',
      'Packaging assembly & quality verification',
      'Event-day or multi-location handover coordination',
    ],
    iconKey: 'gifts',
    coverFallbackKey: 'service-gifts',
    coverVideoUrl: '/Gifts.mp4',
    galleryMediaIds: [],
    galleryFallbackKeys: ['service-gifts', 'service-gifts-detail', 'hero-consultancy'],
    visibility: 'published',
    displayOrder: 1,
    accentTone: 'peach',
    updatedAt: NOW,
  },
  {
    id: 'svc-artist',
    slug: 'artist',
    title: 'Artist',
    tagline: 'Live talent curated for elevated corporate atmospheres.',
    shortDescription:
      'End-to-end artist sourcing, scheduling, rider coordination, and stage readiness for galas, summits, and brand celebrations.',
    overview:
      'Great live entertainment transforms a gathering into an enduring memory. Our team manages artist shortlisting, availability coordination, technical rider alignment, and smooth show-day hospitality so your stage runs effortlessly from soundcheck to encore.',
    highlights: [
      'Acoustic ensembles, vocalists, hosts, and keynote performers',
      'Availability checks, scheduling, and briefing coordination',
      'Soundcheck, stage layout, and AV rider alignment',
      'On-site artist hospitality and run-of-show management',
    ],
    deliverables: [
      'Curated talent shortlist matched to audience tone',
      'Booking coordination and appearance schedule',
      'Technical & stage production brief',
      'Show-day stage liaison and wrap-up',
    ],
    iconKey: 'artist',
    coverFallbackKey: 'service-artist',
    coverVideoUrl: '/Artists.mp4',
    galleryMediaIds: [],
    galleryFallbackKeys: ['service-artist', 'service-artist-detail', 'hero-gala'],
    visibility: 'published',
    displayOrder: 2,
    accentTone: 'lavender',
    updatedAt: NOW,
  },
  {
    id: 'svc-promotions',
    slug: 'promotions',
    title: 'Promotions',
    tagline: 'Experiential brand activations designed for real engagement.',
    shortDescription:
      'Strategic promotional setups, launch pavilions, and brand ambassador coordination that bring your message directly to your audience.',
    overview:
      'We help brands stand out in high-footfall venues, exhibitions, and private launches through cohesive promotional environments. By pairing modern display design with trained on-ground coordination, your brand story stays consistent, inviting, and unmistakably recognizable.',
    highlights: [
      'Product launch pavilions and exhibition showcase booths',
      'On-ground promoter briefing and guest engagement flow',
      'Visual merchandising, signage, and branded collateral alignment',
      'Venue coordination, setup supervision, and teardown planning',
    ],
    deliverables: [
      'Activation concept & spatial layout plan',
      'Vendor and fabrication supervision checklist',
      'Campaign schedule & staffing brief',
      'Post-activity summary and wrap documentation',
    ],
    iconKey: 'promotions',
    coverFallbackKey: 'service-promotions',
    coverVideoUrl: '/Promotions.mp4',
    galleryMediaIds: [],
    galleryFallbackKeys: ['service-promotions', 'service-promotions-detail', 'hero-summit'],
    visibility: 'published',
    displayOrder: 3,
    accentTone: 'ice',
    updatedAt: NOW,
  },
  {
    id: 'svc-table-booking',
    slug: 'table-booking',
    title: 'Table Booking',
    tagline: 'VIP hospitality and reserved seating coordination.',
    shortDescription:
      'Structured table allocation and VIP dining hospitality for flagship galas and corporate evenings. Retained in admin and hidden at launch.',
    overview:
      'Table Booking is intentionally kept unpublished at launch so the business team can configure seating workflows and enable it from the admin panel whenever required. Hidden services never appear in public navigation, listings, or inquiry dropdowns.',
    highlights: [
      'Reserved corporate tables and VIP seating coordination',
      'Guest list intake and table preference tracking',
      'Dedicated host check-in and dining flow alignment',
    ],
    deliverables: [
      'Floor-plan coordination and seating matrix',
      'Reservation confirmation workflow',
      'On-site host desk support',
    ],
    iconKey: 'table_booking',
    coverFallbackKey: 'service-table-booking',
    galleryMediaIds: [],
    galleryFallbackKeys: ['service-table-booking', 'hero-gala'],
    visibility: 'hidden', // REQUIRED: Must stay hidden at launch!
    displayOrder: 4,
    accentTone: 'orange',
    updatedAt: NOW,
  },
];



export const SEED_SETTINGS: SiteSettings = {
  companyName: 'Trance Events and Management',
  tagline: 'You Dream It, We Do It.',
  phone: '+91 9768585650',
  email: 'enquiry@tranceevetns.com',
  address: 'Pune, Maharashtra 411001',
  businessHours: 'Monday – Saturday · 10:00 AM – 7:00 PM',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d109565.59111953262!2d73.8746239!3d18.5035801!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2bf2e67461101%3A0x828d43bf9d9ee343!2sPune%2C%20Maharashtra!5e1!3m2!1sen!2sin!4v1797925884111!5m2!1sen!2sin',
  aboutHeading: 'Strategic consultancy meets refined event execution.',
  aboutBody:
    'Trance Events and Management brings business clarity and creative sensibility together under one roof. Whether you are planning a signature corporate gathering, sourcing bespoke brand gifts, coordinating live artists, or rolling out an experiential promotion, our team builds structured plans anchored to your objectives.',
  aboutHighlightTitle: 'End-to-End Coordination',
  aboutHighlightText:
    'Every brief moves cleanly from consultation and scope approval to on-ground execution and post-event follow-through.',
  visionTitle: 'Our Vision',
  visionText:
    'To be a trusted partner for organizations seeking thoughtful strategy, elevated brand presence, and seamlessly crafted experiences that leave lasting goodwill.',
  missionTitle: 'Our Mission',
  missionText:
    'To deliver clear communication, dependable coordination, and creative excellence across consultancy, gifting, talent management, and promotional engagements.',
  coreValues: [
    {
      id: 'val-clarity',
      title: 'Strategic Clarity',
      description: 'We start with your business purpose so every event detail and deliverable serves a defined outcome.',
      iconKey: 'strategy',
    },
    {
      id: 'val-precision',
      title: 'Execution Discipline',
      description: 'Timelines, vendor handovers, and guest touchpoints are managed with calm, structured accountability.',
      iconKey: 'events',
    },
    {
      id: 'val-creativity',
      title: 'Elevated Taste',
      description: 'Fresh visual direction, curated talent, and refined packaging keep your brand looking modern and credible.',
      iconKey: 'consultancy',
    },
    {
      id: 'val-partnership',
      title: 'Long-Term Growth',
      description: 'We build responsive client relationships grounded in transparency, adaptability, and measurable follow-up.',
      iconKey: 'growth',
    },
  ],
  notificationEmail: 'tranceevents@gmail.com',
  updatedAt: NOW,
};
