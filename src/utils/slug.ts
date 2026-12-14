/**
 * Turns a blog file name (or an old-style URL segment) into a URL-safe slug:
 * "The Burden of the Pedestal" -> "the-burden-of-the-pedestal".
 *
 * Shared by the app (useBlog) and vite.config.ts (pre-rendering), so both
 * always agree on a post's address.
 */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
