import heroSummit from '../assets/images/hero-summit.jpg';
import heroGala from '../assets/images/hero-gala.jpg';
import heroConsultancy from '../assets/images/hero-consultancy.jpg';
import aboutTeam from '../assets/images/about-team.jpg';
import serviceGifts from '../assets/images/service-gifts.jpg';
import serviceGiftsDetail from '../assets/images/service-gifts-detail.jpg';
import serviceArtist from '../assets/images/service-artist.jpg';
import serviceArtistDetail from '../assets/images/service-artist-detail.jpg';
import servicePromotions from '../assets/images/service-promotions.jpg';
import servicePromotionsDetail from '../assets/images/service-promotions-detail.jpg';
import serviceTableBooking from '../assets/images/service-table-booking.jpg';
import tranceLogo from '../assets/trance-logo-web.webp';
import tranceLogoLight from '../assets/trance-logo-light.webp';

export const TRANCE_LOGO_URL = tranceLogo;
export const TRANCE_LOGO_LIGHT_URL = tranceLogoLight;

export const FALLBACK_MEDIA: Record<string, string> = {
  'hero-summit': heroSummit,
  'hero-gala': heroGala,
  'hero-consultancy': heroConsultancy,
  'about-team': aboutTeam,
  'service-gifts': serviceGifts,
  'service-gifts-detail': serviceGiftsDetail,
  'service-artist': serviceArtist,
  'service-artist-detail': serviceArtistDetail,
  'service-promotions': servicePromotions,
  'service-promotions-detail': servicePromotionsDetail,
  'service-table-booking': serviceTableBooking,
};

export function resolveFallbackImage(key?: string): string {
  if (!key) return heroSummit;
  return FALLBACK_MEDIA[key] ?? heroSummit;
}

// Keep the headline photos independent of the right-side banner image.
const HERO_HEADING_MEDIA: Readonly<Partial<Record<string, readonly [string, string]>>> = {
  'hero-summit': ['about-team', 'hero-gala'],
  'hero-gala': ['hero-consultancy', 'service-promotions-detail'],
  'hero-consultancy': ['about-team', 'service-gifts-detail'],
};

export function resolveHeroHeadingImages(key: string | undefined, bannerImage: string): readonly [string, string] {
  const pair = key ? HERO_HEADING_MEDIA[key] : undefined;
  return pair ? [resolveFallbackImage(pair[0]), resolveFallbackImage(pair[1])] : [bannerImage, bannerImage];
}
