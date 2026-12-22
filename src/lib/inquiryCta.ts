// Contact links for inquiries, not date-specific bookings or service browsing.
export function isInquiryCta(to?: string): boolean {
  if (!to) return false;
  const [path, search = ''] = to.split('?');
  return path === '/contact' && new URLSearchParams(search).get('type') !== 'booking';
}
