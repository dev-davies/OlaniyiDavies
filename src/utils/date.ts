// Blog dates are written in front matter as "YYYY-MM-DD" and shown as
// "8 July 2026". The locale and time zone are fixed (en-GB, UTC) so the
// pre-rendered page and the browser always print the same text, whatever
// the visitor's own settings are; otherwise a visitor west of UTC could see
// the previous day, and the page would not match its pre-rendered HTML.
const formatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "2026-07-08" → "8 July 2026". Anything unparseable is returned unchanged. */
export function formatPostDate(value: string | undefined): string {
  if (!value) return '';
  const time = Date.parse(value);
  return Number.isNaN(time) ? value : formatter.format(time);
}
