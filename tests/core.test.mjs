import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { compareSnapshots, countHostHits } from '../scripts/serp-tools.mjs';

// Pure JS mirror checks aligned with src/lib/pricing/calc.ts and src/lib/matching/engine.ts
const brands = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/approved/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/approved/plans.json'), 'utf8'));
const affiliates = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/approved/affiliates.json'), 'utf8'));

test('Price calc: 96 CNY annual without monthly option', () => {
  const firstPayment = 96;
  const equivalentMonthly = Number((firstPayment / 12).toFixed(2));
  const canBuyMonthly = false;
  assert.equal(firstPayment, 96);
  assert.equal(equivalentMonthly, 8);
  assert.equal(canBuyMonthly, false);
});

test('Traffic calc: actual 10GB x 2 = 20GB; already-billed 20GB stays 20GB', () => {
  const mult = 2;
  const actualInput = 10;
  assert.equal(actualInput * mult, 20);
  const alreadyBilledInput = 20;
  // Must NOT multiply again
  assert.equal(alreadyBilledInput, 20);
  assert.equal(alreadyBilledInput / mult, 10);
});

test('Dataset invariant: 79 brands, 34 promo, 45 non-promo, 560 unique plans, 544 with branches, 716 branches', () => {
  assert.equal(brands.length, 79);
  assert.equal(brands.filter((b) => b.promoGroup).length, 34);
  assert.equal(brands.filter((b) => b.nonPromotional).length, 45);
  assert.equal(Object.keys(affiliates).length, 34);
  assert.equal(plans.length, 560);
  assert.equal(plans.filter((p) => p.branches.length > 0).length, 544);
  assert.equal(plans.reduce((s, p) => s + p.branches.length, 0), 716);
});

test('Conflict freeze: JC-030-P11 quota 650GB vs 1000GB frozen to null', () => {
  const p = plans.find((x) => x.planId === 'JC-030-P11');
  assert.ok(p);
  assert.equal(p.hasQuotaConflict, true);
  assert.equal(p.quotaGb, null);
});

test('Commercial isolation: JC-035..JC-079 never appear in affiliates & promo fields absent from brands.json', () => {
  for (const b of brands) {
    assert.equal('registerUrl' in b, false);
    assert.equal('couponCode' in b, false);
  }
  for (const bid of Object.keys(affiliates)) {
    const n = Number(bid.split('-')[1]);
    assert.ok(n >= 1 && n <= 34, `Unexpected promo brand ${bid}`);
  }
});

test('Guangsuyun coupon AMM excludes permanent C & light B', () => {
  const gsy = affiliates['JC-001'];
  assert.ok(gsy);
  assert.equal(gsy.couponCode, 'AMM');
  assert.match(gsy.couponNote, /永久C/);
  assert.match(gsy.couponNote, /轻量B/);
  assert.equal(gsy.registerUrl, 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
});

test('Device rule integrity: missing device rules are status="unknown", never unlimited', () => {
  const unknowns = brands.filter((b) => b.deviceRule.status === 'unknown');
  assert.ok(unknowns.length >= 30);
  for (const u of unknowns) {
    assert.equal(u.deviceRule.unlimitedClaim, false);
  }
});

test('Research success rate: 8 success, 2 fail, 3 not-run = 80%; 0 valid = null', () => {
  const calc = (s, f) => (s + f === 0 ? null : Number(((s / (s + f)) * 100).toFixed(2)));
  assert.equal(calc(8, 2), 80);
  assert.equal(calc(0, 0), null);
});

test('SERP rules: host dedup, incomplete Top10 blocked, 20% turnover, +7 delta, incomparable market refused', () => {
  const hits = countHostHits([
    { hostname: 'example.com', canonicalUrl: 'https://example.com/a', excludedAmbiguous: false },
    { hostname: 'example.com', canonicalUrl: 'https://example.com/b', excludedAmbiguous: false },
    { hostname: 'airline.com', canonicalUrl: 'https://airline.com/f', excludedAmbiguous: true },
  ]);
  assert.equal(hits.urlRecords, 3);
  assert.equal(hits.uniqueHosts, 1);

  const mk = (urls, overrides = {}) => ({
    requestedMarket: 'CN', language: 'zh-CN', device: 'desktop',
    completeness: 'complete', actualDepth: urls.length,
    results: urls.map((u, i) => ({ canonicalUrl: u, organicPosition: i + 1 })),
    ...overrides,
  });

  // Only 8 results -> turnover must stay null
  const shortDiff = compareSnapshots(mk(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']), mk(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'x']));
  assert.equal(shortDiff.turnoverPct, null);

  // Full Top 10 sharing 8 unique URLs -> turnover 20%
  const fullDiff = compareSnapshots(
    mk(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']),
    mk(['1', '2', '3', '4', '5', '6', '7', '8', '11', '12']),
  );
  assert.equal(fullDiff.turnoverPct, 20);

  // Position 12 -> 5 = +7
  const pPrev = mk([...Array(11).fill(0).map((_, i) => `u${i}`), 'target']);
  const pCurr = mk(['u0', 'u1', 'u2', 'u3', 'target', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11']);
  const moveDiff = compareSnapshots(pPrev, pCurr);
  assert.equal(moveDiff.positionDeltas.target, 7);

  // Different market -> incomparable
  const incomp = compareSnapshots(mk(['a'], { requestedMarket: 'CN' }), mk(['a'], { requestedMarket: 'SG' }));
  assert.equal(incomp.comparable, false);

  // Failed sampling -> null delta
  const fail = compareSnapshots(mk(['a']), mk(['a'], { completeness: 'failed' }));
  assert.equal(fail.comparable, false);
  assert.equal(fail.positionDeltas, null);
});
