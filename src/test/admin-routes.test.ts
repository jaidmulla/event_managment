import { describe, expect, it } from 'vitest';
import { ADMIN_LOGIN, ADMIN_WORKSPACE, countLogoClick, emptyLogoSequence, createAdminEntryState, hasAdminEntryState, LOGO_CLICK_LIMIT } from '../lib/adminRoutes';

describe('discreet admin entry', () => {
  it('requires five consecutive activations', () => {
    let clicks = emptyLogoSequence();
    for (let n = 1; n <= LOGO_CLICK_LIMIT; n++) {
      clicks = countLogoClick(clicks, 1000 + n * 200);
      expect(clicks.count).toBe(n);
    }
  });
  it('resets after a pause or an interrupted sequence', () => {
    const first = countLogoClick(emptyLogoSequence(), 1000);
    expect(countLogoClick(first, 3001).count).toBe(1);
    expect(countLogoClick(emptyLogoSequence(), 1300).count).toBe(1);
  });
  it('does not treat direct navigation as a logo entry', () => {
    expect(hasAdminEntryState(null)).toBe(false);
    expect(hasAdminEntryState({ logoEntry: false })).toBe(false);
    expect(hasAdminEntryState({ logoEntry: 'true' })).toBe(false);
    expect(hasAdminEntryState(createAdminEntryState())).toBe(true);
    expect(ADMIN_WORKSPACE).not.toBe('/admin');
    expect(ADMIN_LOGIN).not.toBe('/admin/login');
  });
});
