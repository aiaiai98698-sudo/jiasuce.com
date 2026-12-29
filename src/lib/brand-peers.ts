import { BRANDS, PLANS } from './data';
import { deviceStatusLabel, type BrandData } from './matching/engine';

export interface PeerBrandRecommendation {
  brand: BrandData;
  currency: 'CNY' | 'USD' | 'OTHER';
  minFirstPay: number | null;
  deviceLabel: string;
  reasons: string[];
  score: number;
}

interface BrandObjectiveProfile {
  brand: BrandData;
  currency: 'CNY' | 'USD' | 'OTHER';
  minFirstPay: number | null;
  hasMonthly: boolean;
  hasAnnual: boolean;
  hasOneTime: boolean;
  deviceStatus: string;
  deviceBindLimit: number | null;
}

let cachedProfiles: BrandObjectiveProfile[] | null = null;

function buildProfiles(): BrandObjectiveProfile[] {
  if (cachedProfiles) return cachedProfiles;
  cachedProfiles = BRANDS.map((brand) => {
    const bps = PLANS.filter((p) => p.brandId === brand.id && !p.isHistory && !p.isCustom);
    const branches = bps.flatMap((p) => p.branches).filter((br) => br.amount !== null);
    const cnyAmounts = branches.filter((b) => b.currency === 'CNY').map((b) => b.amount as number);
    const usdAmounts = branches.filter((b) => b.currency === 'USD').map((b) => b.amount as number);

    let currency: 'CNY' | 'USD' | 'OTHER' = 'OTHER';
    let minFirstPay: number | null = null;
    if (cnyAmounts.length > 0) {
      currency = 'CNY';
      minFirstPay = Math.min(...cnyAmounts);
    } else if (usdAmounts.length > 0) {
      currency = 'USD';
      minFirstPay = Math.min(...usdAmounts);
    }

    return {
      brand,
      currency,
      minFirstPay,
      hasMonthly: branches.some((b) => b.cycle === '月'),
      hasAnnual: branches.some((b) => b.cycle === '年'),
      hasOneTime: branches.some((b) => b.cycle === '次'),
      deviceStatus: brand.deviceRule.status,
      deviceBindLimit: brand.deviceRule.deviceBindLimit,
    };
  });
  return cachedProfiles;
}

/**
 * Pure objective peer-brand recommendation (ZERO promo/affiliate weighting!).
 * Matches strictly by same currency, similar first-payment tier, shared billing cycles, and device rules.
 */
export function getObjectivePeerBrands(brandId: string, limit = 4): PeerBrandRecommendation[] {
  const profiles = buildProfiles();
  const current = profiles.find((p) => p.brand.id === brandId);
  if (!current) return [];

  const candidates = profiles.filter((p) => p.brand.id !== brandId && p.brand.saleStatus !== 'historical_only');
  const sameCurrency = candidates.filter((p) => p.currency === current.currency);
  const pool = sameCurrency.length >= limit ? sameCurrency : candidates;

  const scored = pool.map((peer) => {
    let score = 0;
    const reasons: string[] = [];

    if (peer.currency === current.currency && current.currency !== 'OTHER') {
      score += 40;
      reasons.push(`同币种 ${peer.currency}`);
    }

    if (current.minFirstPay !== null && peer.minFirstPay !== null && current.minFirstPay > 0) {
      const ratio = Math.abs(peer.minFirstPay - current.minFirstPay) / current.minFirstPay;
      if (ratio <= 0.35) {
        score += 30;
        reasons.push(`相近首付门槛（${peer.currency === 'USD' ? '$' : '¥'}${peer.minFirstPay}）`);
      } else if (ratio <= 0.75) {
        score += 15;
        reasons.push(`可比首付区间（${peer.currency === 'USD' ? '$' : '¥'}${peer.minFirstPay}）`);
      }
    }

    if (peer.deviceStatus === current.deviceStatus) {
      score += 25;
      if (current.deviceBindLimit !== null && peer.deviceBindLimit !== null) {
        const diff = Math.abs(peer.deviceBindLimit - current.deviceBindLimit);
        if (diff <= 2) score += 15;
        reasons.push(`同注明设备上限（${peer.deviceBindLimit}台）`);
      } else {
        reasons.push(`同设备口径（${deviceStatusLabel(peer.deviceStatus)}）`);
      }
    }

    if (current.hasMonthly && peer.hasMonthly) {
      score += 12;
      reasons.push('均含真实月付');
    } else if (current.hasOneTime && peer.hasOneTime) {
      score += 12;
      reasons.push('均含不限时包');
    } else if (current.hasAnnual && peer.hasAnnual) {
      score += 8;
      reasons.push('均含年付档位');
    }

    const deviceLabel =
      peer.deviceBindLimit !== null
        ? `${deviceStatusLabel(peer.deviceStatus)} · ${peer.deviceBindLimit}台`
        : deviceStatusLabel(peer.deviceStatus);

    return {
      brand: peer.brand,
      currency: peer.currency,
      minFirstPay: peer.minFirstPay,
      deviceLabel,
      reasons: reasons.slice(0, 3),
      score,
    };
  });

  return scored
    .sort((a, b) => b.score - a.score || a.brand.id.localeCompare(b.brand.id))
    .slice(0, limit);
}

/**
 * Pure objective helper for /prices/* tables: detect whether raw authorized brand/plan text mentions 1x billing.
 * Clearly presented as unverified merchant statement.
 */
export function hasOneXClaim(brand: BrandData, planQuotaRaw: string): boolean {
  const hay = `${brand.deviceRule.rawText ?? ''} ${brand.routeClaimRaw ?? ''} ${brand.summary ?? ''} ${planQuotaRaw}`;
  return /(?:全\s*1\s*倍|1\s*倍计费|1x|一倍计费|不限倍率|无倍率)/i.test(hay);
}

export function computePricePerGb(amount: number | null, quotaGb: number | null): number | null {
  if (amount === null || quotaGb === null || quotaGb <= 0) return null;
  return Number((amount / quotaGb).toFixed(4));
}
