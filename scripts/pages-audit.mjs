import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] || 'matrix';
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
const rows = files.map((f) => {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  const url = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  const html = fs.readFileSync(f, 'utf8');
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  return { url, title, bytes: Buffer.byteLength(html, 'utf8'), status: 'implemented' };
});

if (mode === 'matrix') {
  fs.writeFileSync(path.join(outDir, 'PAGE-KEYWORD-MATRIX.json'), JSON.stringify(rows, null, 2));
  console.log(`[pages:matrix] Exported ${rows.length} built HTML pages.`);
} else {
  const queue = [
    { page: '/brands/*', action: '仅在获得独立核验资料与维护责任后增量新增品牌详页', priority: 'P1', status: 'queued' },
    { page: '/speedtest/peak/', action: '获得自有或授权测试环境后执行连续晚高峰采样并接入复算', priority: 'P1', status: 'BLOCKED' },
    { page: '/research/monthly-eligibility/', action: '导入新版本数据库后自动重算并保留历史快照', priority: 'P2', status: 'ready' },
  ];
  fs.writeFileSync(path.join(outDir, 'PAGE-UPGRADE-QUEUE.json'), JSON.stringify(queue, null, 2));
  console.log(`[pages:upgrade-plan] Exported ${queue.length} queued upgrade items.`);
}
