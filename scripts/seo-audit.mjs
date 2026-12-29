import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');
const lastBuildPath = path.join(process.cwd(), 'private', 'reports', 'LAST-BUILD.json');
const lastBuild = fs.existsSync(lastBuildPath)
  ? JSON.parse(fs.readFileSync(lastBuildPath, 'utf8'))
  : { indexable: process.env.INDEXABLE !== 'false' };

const expectedIndexable = lastBuild.indexable;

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
const errors = [];
let faqChecks = 0;

for (const f of files) {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  const url = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  const html = fs.readFileSync(f, 'utf8');

  // Basic meta checks
  if (!/<title>.+<\/title>/i.test(html)) errors.push(`${url}: missing <title>`);
  if (!/<meta name="description" content="[^"]+"/i.test(html)) errors.push(`${url}: missing meta description`);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) errors.push(`${url}: expected 1 <h1>, found ${h1Count}`);
  if (!/<link rel="canonical" href="https:\/\/jiasuce\.com\//i.test(html)) errors.push(`${url}: missing canonical`);

  // Robots check (dynamic per build mode!)
  const robotsMatch = html.match(/<meta name="robots" content="([^"]+)"/i);
  const robots = robotsMatch ? robotsMatch[1].toLowerCase() : '';
  if (url === '/404.html' || url === '/search/') {
    if (!robots.includes('noindex')) errors.push(`${url}: must emit noindex`);
  } else if (expectedIndexable) {
    if (!robots.includes('index') || robots.includes('noindex')) errors.push(`${url}: production build must emit index, follow (got "${robots}")`);
  } else {
    if (!robots.includes('noindex')) errors.push(`${url}: preview build must emit noindex (got "${robots}")`);
  }

  // Explicit width/height on <img>
  for (const img of html.matchAll(/<img\s+([^>]+)>/gi)) {
    const attrs = img[1];
    if (!/\bwidth=/.test(attrs) || !/\bheight=/.test(attrs)) {
      errors.push(`${url}: <img> missing explicit width/height`);
    }
  }

  // FAQPage JSON-LD verbatim match against <h3 data-faq-question="true">
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  const domQuestions = [...html.matchAll(/<h3[^>]*data-faq-question="true"[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim(),
  );
  const schemaQuestions = [];
  for (const lm of ldMatches) {
    try {
      const obj = JSON.parse(lm[1]);
      const graph = obj['@graph'] || [obj];
      for (const node of graph) {
        if (node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) {
          for (const q of node.mainEntity) schemaQuestions.push(String(q.name || '').trim());
        }
      }
    } catch (e) {
      errors.push(`${url}: invalid JSON-LD (${e.message})`);
    }
  }
  if (schemaQuestions.length > 0 || domQuestions.length > 0) {
    faqChecks++;
    if (schemaQuestions.length !== domQuestions.length) {
      errors.push(`${url}: FAQPage count mismatch (schema=${schemaQuestions.length}, dom=${domQuestions.length})`);
    } else {
      for (let i = 0; i < schemaQuestions.length; i++) {
        if (schemaQuestions[i] !== domQuestions[i]) {
          errors.push(`${url}: FAQPage verbatim mismatch at #${i + 1}: "${schemaQuestions[i]}" !== "${domQuestions[i]}"`);
        }
      }
    }
  }
}

// robots.txt & sitemap.xml check
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
if (expectedIndexable) {
  if (!robotsTxt.includes('Allow: /') || !robotsTxt.includes('Sitemap: https://jiasuce.com/sitemap.xml')) {
    errors.push('robots.txt invalid for indexable build');
  }
  if (sitemapXml.includes('/search/') || sitemapXml.includes('/404.html')) {
    errors.push('sitemap.xml must exclude /search/ and /404.html');
  }
} else {
  if (!robotsTxt.includes('Disallow: /')) errors.push('preview robots.txt must disallow all');
}

const outDir = path.join(process.cwd(), 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'SEO-AUDIT.json'), JSON.stringify({ indexable: expectedIndexable, pages: files.length, faqChecks, errors }, null, 2));
console.log(`[seo:audit] indexable=${expectedIndexable} pages=${files.length} faqPagesVerified=${faqChecks} errors=${errors.length}`);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
