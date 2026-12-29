import type { APIRoute } from 'astro';
import { SITE_CONFIG, isBuildIndexable } from '../lib/site-config';
import { ALL_NAV_ITEMS } from '../lib/navigation';
import { BRANDS, CLIENTS } from '../lib/data';
import { ARTICLES_META } from '../lib/articles-meta';

const EXTRA_ROUTES = [
  '/',
  '/articles/',
  '/clients/windows/',
  '/clients/macos/',
  '/clients/android/',
  '/clients/ios/',
  '/clients/linux/',
  '/clients/router/',
  '/scenarios/',
  '/devices/',
  '/guides/',
  '/help/',
  '/help/status/',
  '/knowledge/',
  '/research/',
  '/research/monthly-eligibility/',
  '/research/device-limits/',
  '/research/compatibility/',
  '/research/conflicts/',
  '/research/brands-timeline/',
  '/methodology/',
  '/tools/',
  '/tools/device-match/',
  '/tools/compatibility/',
  '/tools/device-limit/',
  '/tools/traffic/',
  '/tools/cost/',
  '/tools/speed-analysis/',
  '/tools/diagnosis/',
  '/prices/under-20/',
  '/prices/budget/',
  '/prices/monthly/',
  '/prices/annual-light/',
  '/prices/traffic-packs/',
  '/prices/high-data/',
  '/prices/usd/',
  '/prices/gib/',
  '/offers/',
  '/speedtest/peak/',
  '/brands/guangsuyun/',
  '/brands/guangnianti/',
  '/brands/huanqiuti/',
  '/brands/jc-035/',
  '/brands/jc-060/',
  '/about/',
  '/contact/',
  '/privacy/',
  '/disclosure/',
  '/editorial-policy/',
  '/sitemap/',
];

export const GET: APIRoute = () => {
  const indexable = isBuildIndexable();
  if (!indexable) {
    // Preview builds emit an empty urlset so preview never feeds real crawlers
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n`,
      { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
    );
  }

  const urls = new Set<string>([
    ...EXTRA_ROUTES,
    ...ALL_NAV_ITEMS.map((i) => i.href),
    ...BRANDS.map((b) => `/brands/${b.slug}/`),
    ...CLIENTS.map((c) => c.url),
    ...ARTICLES_META.map((a) => `/articles/${a.slug}/`),
  ]);

  const sorted = [...urls].sort();
  const v2UpdatedPrefixes = ['/clients/', '/articles/', '/prices/', '/brands/', '/tools/device-match/'];
  const v2UpdatedExact = new Set(['/', '/research/conflicts/', '/research/brands-timeline/', '/speedtest/peak/', '/offers/', '/sitemap/']);
  const entries = sorted
    .map((u) => {
      let lastmod = '2026-12-28';
      if (u === '/airports/' || u === '/research/monthly-eligibility/' || u === '/research/device-limits/' || u === '/research/compatibility/') {
        lastmod = SITE_CONFIG.dataUpdatedAt;
      } else if (v2UpdatedExact.has(u) || v2UpdatedPrefixes.some((p) => u.startsWith(p))) {
        lastmod = SITE_CONFIG.siteUpdatedAt;
      }
      return `  <url>\n    <loc>${SITE_CONFIG.siteUrl}${u}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
