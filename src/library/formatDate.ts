/**
 * The date formats the site shows.
 * "year" is "2026", "monthYear" is "March 2026", "short" is "04 Oct 2025".
 */
export type DateStyle = 'year' | 'monthYear' | 'short';

/**
 * Formats a date in UTC, in the same way the Jekyll site did.
 */
export function formatDate(date: Date, style: DateStyle): string {
  if (style === 'year') {
    return String(date.getUTCFullYear());
  }
  if (style === 'monthYear') {
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }
  const day = String(date.getUTCDate()).padStart(2, '0');
  // en-US, because en-GB writes September as "Sept" and Jekyll wrote "Sep".
  const month = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  return `${day} ${month} ${date.getUTCFullYear()}`;
}
