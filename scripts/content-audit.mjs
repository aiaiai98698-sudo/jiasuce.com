import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] || 'audit';
const distDir = path.join(process.cwd(), 'dist');
const outDir = path.join(process.cwd(), 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });

function stripNonProse(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function countHan(text) {
  const m = text.match(/[\u4e00-\u9fff]/g);
  return m ? m.length : 0;
}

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
const report = [];
const errors = [];

for (const f of files) {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  const url = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  const html = fs.readFileSync(f, 'utf8');
  const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
  const articleMatch = html.match(/<article[^>]*data-pillar="multiple-devices"[^>]*>([\s\S]*?)<\/article>/i);
  const proseSource = articleMatch ? articleMatch[1] : (mainMatch ? mainMatch[0] : html);
  const cleanText = stripNonProse(proseSource);
  const han = countHan(cleanText);

  // Check for unparsed Markdown ** in visible body
  const hasRawStars = /\*\*[^*\s][^*]*\*\*/.test(cleanText);
  if (hasRawStars) errors.push(`${url}: found unparsed ** bold marker`);

  // Check duplicate <h2> within main (ignoring sidebar/footer)
  const h2Scope = mainMatch ? mainMatch[0].replace(/<footer[\s\S]*?<\/footer>/gi, '') : html;
  const h2s = [...h2Scope.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  const seenH2 = new Set();
  for (const h of h2s) {
    if (h && seenH2.has(h)) errors.push(`${url}: duplicate <h2> "${h}"`);
    seenH2.add(h);
  }

  report.push({ url, visibleHan: han, h2Count: h2s.length, hasRawStars });
}

const pillar = report.find((r) => r.url === '/devices/multiple/');
if (!pillar || pillar.visibleHan < 10000) {
  errors.push(`S++ pillar /devices/multiple/ visible Han count ${pillar ? pillar.visibleHan : 0} < 10000!`);
}

fs.writeFileSync(path.join(outDir, 'CONTENT-QUALITY-REPORT.json'), JSON.stringify({ pages: report, errors }, null, 2));
console.log(`[content:${mode}] Checked ${report.length} pages. S++ pillar /devices/multiple/ visible Han = ${pillar?.visibleHan ?? 0}. Errors = ${errors.length}`);
if (errors.length > 0 && mode !== 'count') {
  console.error(errors.join('\n'));
  process.exit(1);
}
