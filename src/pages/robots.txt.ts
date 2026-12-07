/**
 * robots.txt: allow everything and point to the sitemap.
 *
 * Crawlers only read robots.txt at the root of a domain, so on a GitHub project site
 * (https://<user>.github.io/<repo>/) this file isn't used; it takes effect on a user site
 * or a custom domain. The sitemap URL includes the base path either way.
 */
import type { APIRoute } from 'astro';
import { withBase } from '@utils/withBase';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(withBase('/sitemap-index.xml'), site);
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
