export const heroSequence = [
  { id: 'entrance', name: 'Entrance', start: 0, end: .15, file: '01-grand-entrance.webp', label: 'Trance Events and Management', badgeIcon: '/Trance%20Events%20and%20Management.png', title: 'Where Vision Meets Possibility.', description: 'Strategic business solutions and exceptional event experiences.', cta: 'Inquire Now', to: '/contact?type=general', focal: '53%', travel: 1.5, scale: .075, reveal: 'dissolve', alt: 'Warmly illuminated entrance to a contemporary corporate venue' },
  { id: 'consultancy', name: 'Consultancy', start: .15, end: .30, file: '02-business-consultancy.webp', label: 'Business Consultancy', badgeIcon: '/Business%20Consultancy.png', title: 'Turning Strategy Into Growth.', description: 'Business planning, market research, sales and marketing solutions.', cta: 'Request a Consultation', to: '/contact?type=general', focal: '55%', travel: -2.0, scale: .055, reveal: 'left', alt: 'Contemporary glass-walled business consultancy meeting space' },
  { id: 'promotions', name: 'Promotions', start: .30, end: .45, file: '03-brand-promotions.webp', label: 'Brand Promotions', badgeIcon: '/Brand%20Promotions.png', title: 'Make Your Brand Impossible to Ignore.', description: 'Creative promotions and impactful brand experiences.', cta: 'Explore Promotions', to: '/services/promotions', focal: '58%', travel: 2.0, scale: .055, reveal: 'right', alt: 'Exhibition venue with a branded activation display' },
  { id: 'gifts', name: 'Gifts', start: .45, end: .60, file: '04-corporate-gifts.webp', label: 'Corporate Gifting', badgeIcon: '/Corporate%20Gifting.png', title: 'Thoughtfully Curated. Beautifully Delivered.', description: 'Meaningful gifts that strengthen professional relationships.', cta: 'Explore Gifts', to: '/services/gifts', focal: '54%', travel: -1.25, scale: .06, reveal: 'dissolve', alt: 'Gift boxes and curated packaging in a warmly lit display' },
  { id: 'artists', name: 'Artists', start: .60, end: .75, file: '05-artist-management.webp', label: 'Artist Management', badgeIcon: '/Artist%20Management.png', title: 'Talent That Transforms Experiences.', description: 'Professional artist management and memorable performances.', cta: 'Explore Artists', to: '/services/artist', focal: '55%', travel: 2.1, scale: .055, reveal: 'up', alt: 'Artist lounge and performance preparation space' },
  { id: 'events', name: 'Events', start: .75, end: .92, file: '06-grand-event-hall.webp', label: 'Event Management', badgeIcon: '/Event%20Management.png', title: 'Creating Experiences That Last.', description: 'From concept to execution, we bring exceptional events to life.', cta: 'Plan Your Event', to: '/contact?type=booking', focal: '55%', travel: 0, scale: .085, reveal: 'left', alt: 'Grand auditorium with stage lighting and rows of seating' },
  { id: 'brand', name: 'Trance', start: .92, end: 1, file: '07-brand-reveal.webp', label: 'Trance Events and Management', badgeIcon: '/Trance%20Events%20and%20Management.png', title: "Let's Create Something Extraordinary.", description: 'Strategic Solutions. Exceptional Experiences.', cta: 'Inquire Now', to: '/contact?type=general', focal: '57%', travel: 0, scale: .065, reveal: 'dissolve', alt: 'Close view of an illuminated corporate event stage' },
] as const;

export const heroImage = (file: string) => '/trance-hero/' + file;

export function chapterAt(progress: number) {
  for (let index = heroSequence.length - 1; index >= 0; index--) {
    if (progress >= heroSequence[index].start) return index;
  }
  return 0;
}

export function resolveHeroLink(to: string, publishedSlugs: readonly string[]) {
  const prefix = '/services/';
  if (to.startsWith(prefix) && !publishedSlugs.includes(to.slice(prefix.length))) return '/services';
  return to;
}
