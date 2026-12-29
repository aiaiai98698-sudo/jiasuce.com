import fs from 'node:fs';
import path from 'node:path';

const isDryRun = !process.argv.includes('--submit');
const sitemapPath = path.join(process.cwd(), 'dist', 'sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error('[indexnow] dist/sitemap.xml not found. Run production build first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (isDryRun) {
  console.log(`[indexnow] DRY RUN (safe mode). Would submit ${urls.length} URLs for https://jiasuce.com.`);
  console.log('[indexnow] Sample:', urls.slice(0, 5));
  process.exit(0);
}

const key = process.env.INDEXNOW_KEY;
if (!key) {
  console.error('[indexnow] BLOCKED: INDEXNOW_KEY env var not set. Refusing to submit.');
  process.exit(1);
}
console.log('[indexnow] Submission intentionally disabled in local engineering mode.');
process.exit(1);
