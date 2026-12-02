import type { APIRoute } from 'astro';
import { orderSettings } from '../data/site';

// While the site is a preview, search engines should not list it.
export const GET: APIRoute = ({ site }) =>
  new Response(
    orderSettings.demoMode ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
