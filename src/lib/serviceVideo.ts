import type { ServiceItem } from '../types/models';

export const SERVICE_VIDEO_PRESETS = [
  { label: 'None (use cover image)', value: '' },
  { label: 'Gifts (/Gifts.mp4)', value: '/Gifts.mp4' },
  { label: 'Artists (/Artists.mp4)', value: '/Artists.mp4' },
  { label: 'Promotions (/Promotions.mp4)', value: '/Promotions.mp4' },
  { label: 'Showreel (/Trance-Showreel-HD.mp4)', value: '/Trance-Showreel-HD.mp4' },
] as const;

const DEFAULT_VIDEO_BY_SLUG: Readonly<Record<string, string>> = {
  gifts: '/Gifts.mp4',
  artist: '/Artists.mp4',
  promotions: '/Promotions.mp4',
};

/**
 * Allows empty string (disabled), safe local root-relative .mp4/.webm paths,
 * or direct https:// .mp4/.webm URLs. Rejects javascript:, data:, and protocol-relative paths.
 */
export function isSafeServiceVideoUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.includes('..') || /\s/.test(trimmed)) return false;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return /\.(mp4|webm)$/i.test(trimmed.split('?')[0]);
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && /\.(mp4|webm)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

/**
 * Resolves the active cover video for a service.
 * - If admin explicitly saved `coverVideoUrl` (including `""` to turn video off), respect it.
 * - If legacy record has `coverVideoUrl === undefined`, fall back to the matching built-in video preset.
 */
export function resolveServiceVideoUrl(
  service: Pick<ServiceItem, 'slug' | 'coverVideoUrl'>
): string {
  if (service.coverVideoUrl !== undefined) {
    const trimmed = service.coverVideoUrl.trim();
    return trimmed && isSafeServiceVideoUrl(trimmed) ? trimmed : '';
  }
  const fallback = DEFAULT_VIDEO_BY_SLUG[service.slug.toLowerCase()];
  return fallback ?? '';
}
