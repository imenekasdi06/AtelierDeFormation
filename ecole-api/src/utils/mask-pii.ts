/**
 * PII masking utilities.
 * Use these when logging to avoid writing personal data to log files.
 *
 * NEVER log:
 * - Full email addresses
 * - Passwords or tokens
 * - Phone numbers
 * - Full names combined with other identifiers
 */

/**
 * Masks an email address: "user@example.com" → "u***@example.com"
 */
export function maskEmail(email: string): string {
  const atIndex = email.indexOf('@');
  if (atIndex <= 0) return '***@***';
  const user = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  const masked = user[0] + '***';
  return `${masked}@${domain}`;
}

/**
 * Masks a phone number: "+213 555 123 456" → "+213 *** *** 456"
 */
export function maskPhone(phone: string): string {
  if (phone.length <= 4) return '****';
  return phone.slice(0, 4) + '***' + phone.slice(-3);
}

/**
 * Masks a name: "Mohamed Amine Benali" → "M*** B***"
 */
export function maskName(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => (part[0] ?? '') + '***')
    .join(' ');
}
