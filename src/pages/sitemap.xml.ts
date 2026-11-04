import type { APIRoute } from 'astro';
import { getLocations, getPages, getPosts, getServices } from '../lib/content';
import { canonicalUrl } from '../lib/site';

const escapeXml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// noindex pages (thank-you, 404, an empty blog) are never listed (SITE_RULES 1.7).
export const GET: APIRoute = async () => {
  const [pages, services, locations, posts] = await Promise.all([getPages(), getServices(), getLocations(), getPosts()]);
  const entries: { path: string; lastmod?: Date }[] = [
    { path: '/' },
    ...pages.filter((p) => !p.data.noindex).map((p) => ({ path: p.data.path, lastmod: p.data.updatedAt })),
    { path: '/services' },
    ...services.map((s) => ({ path: `/services/${s.id}`, lastmod: s.data.updatedAt })),
    { path: '/locations' },
    ...locations.map((l) => ({ path: `/locations/${l.id}`, lastmod: l.data.updatedAt })),
    ...(posts.length > 0 ? [{ path: '/blog', lastmod: posts[0].data.updatedAt ?? posts[0].data.date }] : []),
    ...posts.map((p) => ({ path: `/blog/${p.id}`, lastmod: p.data.updatedAt ?? p.data.date })),
  ];
  const urls = entries.map(({ path, lastmod }) => `  <url><loc>${escapeXml(canonicalUrl(path))}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
