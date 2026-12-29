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

const key = (process.env.INDEXNOW_KEY || '').trim();
if (!key) {
  console.error('[indexnow] BLOCKED: INDEXNOW_KEY env var not set. Refusing to submit.');
  process.exit(1);
}

const keyLocation = `https://jiasuce.com/${key}.txt`;
const keyCheck = await fetch(keyLocation);
const keyBody = (await keyCheck.text()).trim();
if (!keyCheck.ok || keyBody !== key) {
  console.error(`[indexnow] Key verification file not live yet: ${keyLocation} -> HTTP ${keyCheck.status}`);
  process.exit(1);
}

const resp = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: 'jiasuce.com',
    key,
    keyLocation,
    urlList: urls,
  }),
});

const text = await resp.text();
console.log(`[indexnow] Submitted ${urls.length} URLs -> HTTP ${resp.status} ${resp.statusText}${text ? ` | ${text.slice(0, 200)}` : ''}`);
if (resp.status !== 200 && resp.status !== 202) {
  process.exit(1);
}
