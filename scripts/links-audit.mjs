import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] || 'audit';
const distDir = path.join(process.cwd(), 'dist');
const outDir = path.join(process.cwd(), 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });

function walkHtml(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const files = walkHtml(distDir);
const knownRoutes = new Set();
for (const f of files) {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  if (rel === 'index.html') knownRoutes.add('/');
  else if (rel === '404.html') knownRoutes.add('/404.html');
  else knownRoutes.add('/' + rel.replace(/index\.html$/, ''));
}

const incoming = new Map();
for (const r of knownRoutes) incoming.set(r, 0);
const edges = [];
const errors = [];

for (const f of files) {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  const from = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  const htmlRaw = fs.readFileSync(f, 'utf8');
  // Ignore inline <script> template literals when extracting real DOM anchors
  const html = htmlRaw.replace(/<script[\s\S]*?<\/script>/gi, '');
  const anchors = [...html.matchAll(/<a\s+([^>]*?)>/gi)];
  for (const a of anchors) {
    const attrs = a[1];
    const hrefMatch = attrs.match(/href=["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    const rawHref = hrefMatch[1];
    if (rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('javascript:')) continue;

    if (rawHref.startsWith('http://') || rawHref.startsWith('https://')) {
      const relMatch = attrs.match(/rel=["']([^"']*)["']/i);
      const relVal = (relMatch ? relMatch[1] : '').toLowerCase();
      if (!relVal.includes('noopener')) {
        errors.push(`${from}: external link missing noopener -> ${rawHref}`);
      }
      if (/gsyvipaff|twilightaff|flycataff|aff\./i.test(rawHref) && (!relVal.includes('sponsored') || !relVal.includes('nofollow'))) {
        errors.push(`${from}: affiliate link missing nofollow sponsored -> ${rawHref}`);
      }
      continue;
    }

    const clean = rawHref.split('#')[0].split('?')[0];
    if (!clean || clean.startsWith('/_astro/') || clean.startsWith('/images/') || clean === '/favicon.svg') continue;
    const norm = clean === '/' ? '/' : clean.endsWith('.html') || clean.endsWith('.xml') || clean.endsWith('.txt') ? clean : clean.endsWith('/') ? clean : `${clean}/`;
    const isStaticFeedOrTxt = (norm.endsWith('.xml') || norm.endsWith('.txt')) && fs.existsSync(path.join(distDir, norm.slice(1)));
    if (isStaticFeedOrTxt) continue;
    if (!knownRoutes.has(norm)) {
      errors.push(`${from}: broken internal link -> ${rawHref} (normalized: ${norm})`);
    } else if (norm !== from) {
      incoming.set(norm, (incoming.get(norm) || 0) + 1);
      edges.push({ from, to: norm });
    }
  }
}

const orphans = [...incoming.entries()]
  .filter(([route, cnt]) => cnt === 0 && route !== '/' && route !== '/404.html' && route !== '/search/')
  .map(([route]) => route);
for (const o of orphans) errors.push(`orphan page (0 incoming internal links): ${o}`);

fs.writeFileSync(path.join(outDir, 'INTERNAL-LINK-GRAPH.json'), JSON.stringify({ nodes: knownRoutes.size, edges: edges.length, orphans, errors }, null, 2));
console.log(`[links:${mode}] Nodes=${knownRoutes.size} Edges=${edges.length} Orphans=${orphans.length} Errors=${errors.length}`);
if (errors.length > 0 && mode === 'audit') {
  console.error(errors.join('\n'));
  process.exit(1);
}
