/** A discreet entry point for the workspace, not an authentication mechanism. */
export const ADMIN_WORKSPACE = '/workspace-8f4c2e71';
export const ADMIN_LOGIN = `${ADMIN_WORKSPACE}/access`;
export const LOGO_CLICK_LIMIT = 5;
const MAX_CLICK_GAP = 2000;
export type LogoClickSequence = { count: number; lastAt: number };
export const emptyLogoSequence = (): LogoClickSequence => ({ count: 0, lastAt: 0 });
export function countLogoClick(previous: LogoClickSequence, now: number): LogoClickSequence {
  const elapsed = now - previous.lastAt;
  return { count: previous.count > 0 && elapsed >= 0 && elapsed <= MAX_CLICK_GAP ? previous.count + 1 : 1, lastAt: now };
}
export const createAdminEntryState = () => ({ logoEntry: true });
export function hasAdminEntryState(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'logoEntry' in state && state.logoEntry === true;
}
