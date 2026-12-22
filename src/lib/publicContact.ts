export function publicPhoneHref(phone: string): string | undefined {
  const value = phone.trim();
  if (!/^[+\d\s()-]+$/.test(value)) return undefined;
  const digits = value.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return undefined;
  return 'tel:' + (value.startsWith('+') ? '+' + digits : digits.length === 10 ? '+91' + digits : digits);
}
