import { describe, expect, it } from 'vitest';
import { chapterAt, heroImage, heroSequence, resolveHeroLink } from '../components/hero/heroSequenceConfig';

describe('Trance cinematic hero timeline', () => {
  it('maps all seven chapter boundaries with no gaps in either direction', () => {
    expect(heroSequence).toHaveLength(7);
    heroSequence.forEach((scene, i) => {
      expect(chapterAt(scene.start)).toBe(i);
      expect(chapterAt((scene.start + scene.end) / 2)).toBe(i);
      if (i > 0) expect(chapterAt(scene.start - .00001)).toBe(i - 1);
      if (i < 6) expect(scene.end).toBe(heroSequence[i + 1].start);
      expect(heroImage(scene.file)).toMatch(/^\/trance-hero\/0[1-7]-.+\.webp$/);
    });
    expect(chapterAt(1)).toBe(6);
  });

  it('never sends a chapter CTA to an unpublished service', () => {
    expect(resolveHeroLink('/services/gifts', ['gifts'])).toBe('/services/gifts');
    expect(resolveHeroLink('/services/artist', ['gifts'])).toBe('/services');
    expect(resolveHeroLink('/contact?type=booking', [])).toBe('/contact?type=booking');
  });
});
