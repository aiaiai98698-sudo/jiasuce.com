import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SHOT_DIR = path.resolve(process.cwd(), 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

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
          res.end(fs.readFileSync(path.join(DIST_DIR, '404.html')));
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

const NAV_24 = [
  '/recommend/', '/reviews/', '/airports/', '/compare/', '/stable/', '/dedicated/', '/prices/', '/backup/',
  '/scenarios/beginner/', '/devices/mobile/', '/devices/desktop/', '/devices/multiple/',
  '/scenarios/work/', '/scenarios/meeting/', '/scenarios/video/', '/scenarios/light/',
  '/clients/', '/guides/clash/', '/guides/import/', '/help/subscription/',
  '/help/timeout/', '/speedtest/', '/knowledge/network/', '/knowledge/vpn-vs-airport/',
];

const VIEWPORTS = [
  { name: '360', width: 360, height: 800 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

const { server, baseUrl } = await startServer();
let browser;
const consoleErrors = [];
const pageErrors = [];

try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  // 1. Homepage verification + screenshots across viewports
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert.equal(overflow, false, `Horizontal overflow detected at ${vp.width}px`);
    if (vp.name === '1440') {
      assert.equal(await page.title(), '加速测 - 机场推荐、设备匹配与机场客户端指南');
      const h1 = (await page.locator('h1').textContent())?.trim();
      assert.equal(h1, '你的设备，适合哪种机场？');
      const heroImgOk = await page.evaluate(() => {
        const img = document.querySelector('.hero-img');
        return !!img && img.complete && img.naturalWidth > 0;
      });
      assert.equal(heroImgOk, true, 'Hero 3D robot image failed to load');
      // V2.1: Test inline homepage instant matcher (click iOS tile -> live Top 5 preview)
      await page.click('.device-picker-card .device-tile[data-os="ios"]');
      await page.waitForSelector('#hm-preview-list .hm-row', { timeout: 10000 });
      const hmRows = await page.locator('#hm-preview-list .hm-row').count();
      assert.equal(hmRows, 5, `Homepage inline matcher expected 5 preview rows, got ${hmRows}`);
      await page.screenshot({ path: path.join(SHOT_DIR, 'home-desktop-1440.png'), fullPage: true });
    }
    if (vp.name === '768') {
      await page.screenshot({ path: path.join(SHOT_DIR, 'home-tablet-768.png'), fullPage: false });
    }
    if (vp.name === '390') {
      await page.screenshot({ path: path.join(SHOT_DIR, 'home-mobile-390.png'), fullPage: true });
      // Mobile drawer open + Esc close
      await page.click('#mobile-menu-toggle');
      const openCls = await page.locator('#site-sidebar').evaluate((el) => el.classList.contains('is-open'));
      assert.equal(openCls, true, 'Mobile sidebar drawer did not open');
      await page.keyboard.press('Escape');
      const closedCls = await page.locator('#site-sidebar').evaluate((el) => !el.classList.contains('is-open'));
      assert.equal(closedCls, true, 'Mobile sidebar drawer did not close on Escape');
    }
  }

  // 2. Verify all 24 navigation routes load 200 with 1 <h1>
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const route of NAV_24) {
    const resp = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
    assert.equal(resp?.status(), 200, `Nav route ${route} returned ${resp?.status()}`);
    const h1Count = await page.locator('h1').count();
    assert.equal(h1Count, 1, `Nav route ${route} expected 1 h1, got ${h1Count}`);
  }

  // 3. Screenshot S++ pillar & verify new organic entry hubs + /airports/ drawer
  await page.goto(`${baseUrl}/devices/multiple/`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOT_DIR, 'pillar-multiple-1280.png'), fullPage: false });

  for (const extra of ['/clients/windows/', '/clients/ios/', '/clients/clash-nyanpasu/', '/clients/nikki/', '/articles/', '/articles/annual-vs-monthly-trap/', '/articles/old-airport-brand-verification-guide/', '/articles/airport-subscription-renewal-price-trap/', '/articles/windows-wsl2-proxy-networking-guide/', '/articles/airport-shutdown-runaway-risk-checklist/', '/prices/under-20/', '/prices/annual-light/', '/prices/usd/', '/prices/gib/', '/research/conflicts/', '/research/brands-timeline/', '/speedtest/peak/', '/offers/', '/brands/guangnianti/', '/brands/huanqiuti/']) {
    const r = await page.goto(`${baseUrl}${extra}`, { waitUntil: 'domcontentloaded' });
    assert.equal(r?.status(), 200, `Extra route ${extra} returned ${r?.status()}`);
    assert.equal(await page.locator('h1').count(), 1, `Extra route ${extra} expected 1 h1`);
  }

  await page.goto(`${baseUrl}/airports/`, { waitUntil: 'networkidle' });
  await page.locator('.air-open-btn').first().click();
  await page.waitForFunction(() => (document.getElementById('air-modal-body')?.textContent || '').includes('JC-001'), { timeout: 10000 });
  const modalVisible = await page.locator('#air-modal').isVisible();
  assert.equal(modalVisible, true, '/airports/ plan drawer modal did not open');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#air-modal').isVisible(), false, '/airports/ modal did not close on Escape');

  // 4. Interactive Device Match tool (lazy JSON + SVG 4-status distribution bar)
  await page.goto(`${baseUrl}/tools/device-match/?os=ios`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#dm-results article', { timeout: 10000 });
  const osSelected = await page.locator('#dm-os').inputValue();
  assert.equal(osSelected, 'ios');
  const cardCount = await page.locator('#dm-results article').count();
  assert.ok(cardCount > 0, 'Device matcher produced zero results');
  const barSum = await page.evaluate(() => {
    return ['bar-match', 'bar-cond', 'bar-unk', 'bar-bad']
      .reduce((acc, id) => acc + Number(document.getElementById(id)?.getAttribute('width') || 0), 0);
  });
  assert.ok(barSum >= 795, `Expected SVG distribution bar total width ~800, got ${barSum}`);
  await page.screenshot({ path: path.join(SHOT_DIR, 'device-match-1280.png'), fullPage: false });

  // 4b. Verify RSS 2.0 feed, peer-brand cards on brand pages, and interactive /prices/ filters
  const rssResp = await page.request.get(`${baseUrl}/rss.xml`);
  assert.equal(rssResp.status(), 200, '/rss.xml did not return 200');
  const rssXml = await rssResp.text();
  assert.ok(rssXml.includes('<rss version="2.0"'), '/rss.xml missing RSS 2.0 header');
  const rssItemCount = (rssXml.match(/<item>/g) || []).length;
  assert.ok(rssItemCount >= 57, `Expected >= 57 RSS items, got ${rssItemCount}`);

  await page.goto(`${baseUrl}/brands/guangsuyun/`, { waitUntil: 'domcontentloaded' });
  const peerCount = await page.locator('[aria-labelledby="peer-brands-heading"] a[href^="/brands/"]').count();
  assert.equal(peerCount, 4, `Expected 4 objective peer-brand cards on /brands/guangsuyun/, got ${peerCount}`);

  await page.goto(`${baseUrl}/prices/under-20/`, { waitUntil: 'networkidle' });
  await page.selectOption('[data-ptf-sort]', 'per_gb_asc');
  const ptfStatus = (await page.locator('[data-ptf-status]').textContent()) || '';
  assert.ok(ptfStatus.includes('当前显示'), `Price filter status did not update: ${ptfStatus}`);

  // 5. Price calc (96 CNY annual non-monthly)
  await page.goto(`${baseUrl}/tools/cost/`, { waitUntil: 'networkidle' });
  const costText = await page.locator('#pc-out').textContent();
  assert.match(costText || '', /¥96/);
  assert.match(costText || '', /¥8\/月/);
  assert.match(costText || '', /不可选/);
  assert.match(costText || '', /禁止/);

  // 6. Traffic calc (10GB x 2 = 20GB & already_billed stays 20GB)
  await page.goto(`${baseUrl}/tools/traffic/`, { waitUntil: 'networkidle' });
  assert.match((await page.locator('#tf-out').textContent()) || '', /20 GB/);
  await page.selectOption('#tf-mode', 'already_billed');
  await page.fill('#tf-amount', '20');
  await page.click('#tf-calc');
  assert.match((await page.locator('#tf-out').textContent()) || '', /10 GB/);

  // 7. Upgraded Multi-Dimensional Search tests (Pagefind + 79 brands + 560 plans + 28 clients)
  await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
  await page.fill('#pf-search-input', '机场');
  await page.click('#pf-search-btn');
  await page.waitForFunction(() => (document.getElementById('pf-status')?.textContent || '').includes('家品牌档案'), { timeout: 10000 });
  const airportPages = Number(await page.locator('#cnt-pages').textContent());
  const airportBrands = Number(await page.locator('#cnt-brands').textContent());
  const airportPlans = Number(await page.locator('#cnt-plans').textContent());
  assert.ok(airportPages >= 150, `Expected >= 150 pages matching "机场", got ${airportPages}`);
  assert.equal(airportBrands, 79, `Expected 79 brands matching "机场", got ${airportBrands}`);
  assert.equal(airportPlans, 560, `Expected 560 plans matching "机场", got ${airportPlans}`);

  // Verify URL state sync & restoration on /search/
  await page.click('.pf-tab[data-tab="brands"]');
  await page.waitForTimeout(100);
  const syncedUrl = page.url();
  assert.ok(syncedUrl.includes('tab=brands'), `Expected URL to sync tab=brands, got ${syncedUrl}`);
  await page.goto(`${baseUrl}/search/?q=%E5%85%89%E9%80%9F%E4%BA%91&tab=plans`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => (document.getElementById('pf-status')?.textContent || '').includes('共找到'), { timeout: 10000 });
  const plansTabActive = await page.locator('.pf-tab[data-tab="plans"]').evaluate((el) => el.classList.contains('btn-primary'));
  assert.equal(plansTabActive, true, 'URL state restore failed to activate tab=plans');

  const queries = ['光速云', 'Clash', 'Windows', '安卓', '多设备', '机场价格', '订阅失败', '节点超时', 'VPN区别'];
  for (const q of queries) {
    await page.fill('#pf-search-input', q);
    await page.click('#pf-search-btn');
    await page.waitForFunction(() => {
      const txt = document.getElementById('pf-status')?.textContent || '';
      return txt.includes('共找到') || txt.includes('未找到');
    }, { timeout: 10000 });
    const status = (await page.locator('#pf-status').textContent()) || '';
    assert.ok(status.includes('共找到'), `Pagefind query "${q}" unexpectedly returned: ${status}`);
  }
  await page.screenshot({ path: path.join(SHOT_DIR, 'search-1280.png'), fullPage: false });

  // Unknown & empty & special char queries
  for (const badQ of ['不存在的超长随机词XYZ999', '<script>alert(1)</script>', '']) {
    await page.fill('#pf-search-input', badQ);
    await page.click('#pf-search-btn');
    await page.waitForTimeout(250);
  }

  assert.equal(consoleErrors.length, 0, `Console errors found: ${consoleErrors.join(' | ')}`);
  assert.equal(pageErrors.length, 0, `Page errors found: ${pageErrors.join(' | ')}`);

  console.log(`[test:e2e] PASS — 6 viewports zero overflow, 24 nav routes 200 OK, drawer OK, tools OK, multi-dim search ("机场"=${airportPages} pages/${airportBrands} brands/${airportPlans} plans) & 9/9 queries OK, 0 console/page errors.`);
} finally {
  if (browser) await browser.close();
  server.closeAllConnections?.();
  server.close();
}
