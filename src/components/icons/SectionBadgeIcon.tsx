const badgeImages = {
  events: '/Event%20Calendar.png',
  services: '/What%20We%20Do.png',
  about: '/about.png',
  values: '/Purpose%20&%20Principles.png',
} as const;

export function SectionBadgeIcon({ section }: { section: keyof typeof badgeImages }) {
  return <img className="eyebrow-icon section-badge-icon" src={badgeImages[section]} alt="" aria-hidden="true" width={22} height={22} decoding="async" />;
}
