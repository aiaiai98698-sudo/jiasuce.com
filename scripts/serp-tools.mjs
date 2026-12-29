import fs from 'node:fs';
import path from 'node:path';

/**
 * Pure SERP diff helper used by both CLI and unit tests.
 * Enforces:
 * - Host deduplication (same domain multiple URLs = 1 host hit, multiple URL rows)
 * - No Top 10 turnover calculation if actualDepth < 10
 * - Refuses direct comparison when market, language, or device differ
 * - Returns null position delta when sampling failed
 */
export function countHostHits(results) {
  const hostSet = new Set();
  for (const r of results) {
    if (r.excludedAmbiguous) continue;
    hostSet.add(r.hostname);
  }
  return { urlRecords: results.length, uniqueHosts: hostSet.size };
}

export function compareSnapshots(prev, curr) {
  if (!prev || !curr) return { comparable: false, reason: 'missing_snapshot', positionDeltas: null, turnoverPct: null };
  if (prev.completeness === 'failed' || curr.completeness === 'failed') {
    return { comparable: false, reason: 'sampling_failed', positionDeltas: null, turnoverPct: null };
  }
  if (prev.requestedMarket !== curr.requestedMarket || prev.language !== curr.language || prev.device !== curr.device) {
    return { comparable: false, reason: 'incomparable_market_language_or_device', positionDeltas: null, turnoverPct: null };
  }

  let turnoverPct = null;
  if (prev.actualDepth >= 10 && curr.actualDepth >= 10) {
    const p10 = new Set(prev.results.slice(0, 10).map((r) => r.canonicalUrl));
    const c10 = new Set(curr.results.slice(0, 10).map((r) => r.canonicalUrl));
    let shared = 0;
    for (const u of c10) if (p10.has(u)) shared++;
    turnoverPct = Number((((10 - shared) / 10) * 100).toFixed(2));
  }

  const prevMap = new Map(prev.results.map((r) => [r.canonicalUrl, r.organicPosition]));
  const positionDeltas = {};
  for (const r of curr.results) {
    if (prevMap.has(r.canonicalUrl) && r.organicPosition != null && prevMap.get(r.canonicalUrl) != null) {
      // Positive delta = moved up (e.g. 12 -> 5 = +7)
      positionDeltas[r.canonicalUrl] = prevMap.get(r.canonicalUrl) - r.organicPosition;
    }
  }

  return {
    comparable: true,
    reason: null,
    turnoverPct,
    positionDeltas,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cmd = process.argv[2] || 'import';
  const outDir = path.join(process.cwd(), 'private', 'reports');
  fs.mkdirSync(outDir, { recursive: true });
  if (cmd === 'import') {
    console.log('[serp:import] No external authorized SERP snapshots imported; schema ready in private/databases/jiasuce.sqlite (status: BLOCKED/0 live market snapshots).');
  } else {
    console.log('[serp:diff] 0 comparable snapshot pairs available yet. Formula tests live in tests/core.test.mjs.');
  }
}
