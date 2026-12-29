import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const OUT_DIR = path.resolve(process.cwd(), 'private', 'reports');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rawUrl = (req.url || '/').split('?')[0];
      let rel = decodeURIComponent(rawUrl);
      if (rel.endsWith('/')) rel += 'index.html';
      let fp = path.join(DIST_DIR, rel);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        if (fs.existsSync(path.join(fp, 'index.html'))) fp = path.join(fp, 'index.html');
        else {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('Not found');
          return;
        }
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const ROUTES = [
  '/',
  '/devices/multiple/',
  '/clients/clash-verge-rev/',
  '/tools/device-match/',
  '/airports/',
  '/search/',
];

const { server, baseUrl } = await startServer();
let browser;

try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const results = [];

  for (const route of ROUTES) {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__cwv = { lcp: null, cls: 0, fcp: null };
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__cwv.lcp = entry.startTime;
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__cwv.cls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') window.__cwv.fcp = entry.startTime;
          }
        }).observe({ type: 'paint', buffered: true });
      } catch {}
    });

    await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      return {
        fcpMs: window.__cwv.fcp !== null ? Math.round(window.__cwv.fcp) : null,
        lcpMs: window.__cwv.lcp !== null ? Math.round(window.__cwv.lcp) : null,
        cls: Number(window.__cwv.cls.toFixed(4)),
        dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        loadMs: nav ? Math.round(nav.loadEventEnd) : null,
        htmlTransferBytes: nav ? Math.round(nav.transferSize || 0) : null,
      };
    });

    const htmlRel = route === '/' ? 'index.html' : `${route.replace(/^\//, '')}index.html`;
    const htmlDiskBytes = fs.existsSync(path.join(DIST_DIR, htmlRel))
      ? fs.statSync(path.join(DIST_DIR, htmlRel)).size
      : null;

    results.push({
      route,
      htmlDiskBytes,
      ...metrics,
      lcpUnder2500ms: metrics.lcpMs !== null ? metrics.lcpMs <= 2500 : null,
      clsUnder01: metrics.cls <= 0.1,
    });
    await page.close();
  }

  // Also record static lazy JSON endpoint sizes
  const dataDir = path.join(DIST_DIR, 'data');
  const dataEndpoints = fs.existsSync(dataDir)
    ? fs.readdirSync(dataDir).map((f) => ({
        path: `/data/${f}`,
        bytes: fs.statSync(path.join(dataDir, f)).size,
      }))
    : [];

  const report = {
    auditedAt: new Date().toISOString().slice(0, 10),
    measurementType: 'local_lab_chromium_loopback',
    note: 'Local loopback Chromium lab measurement only (1440x900). Real-user field INP requires live CrUX/RUM telemetry and is NOT claimed here.',
    fieldInP: null,
    viewport: '1440x900',
    routes: results,
    dataEndpoints,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'PERF-LAB-AUDIT.json'), JSON.stringify(report, null, 2));
  console.log('[perf:audit] Local Chromium Lab CWV Report:');
  for (const r of results) {
    console.log(
      `  ${r.route.padEnd(28)} HTML=${String(r.htmlDiskBytes).padStart(7)} B | FCP=${r.fcpMs}ms | LCP=${r.lcpMs}ms | CLS=${r.cls}`,
    );
  }
  for (const d of dataEndpoints) {
    console.log(`  Lazy JSON ${d.path.padEnd(32)} ${d.bytes} B`);
  }
} finally {
  if (browser) await browser.close();
  server.closeAllConnections?.();
  server.close();
}
