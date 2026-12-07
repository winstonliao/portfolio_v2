/**
 * Prefixes a site-relative path with the configured base path.
 *
 * GitHub Pages serves project repos from `/<repo-name>/`, so a hard-coded `/about`
 * would 404 there. Use this for every internal link and `public/` asset URL:
 *
 *   withBase('/about')       -> '/portfolio/about'  (project site)
 *   withBase('/favicon.svg') -> '/favicon.svg'      (user site or local dev)
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}
