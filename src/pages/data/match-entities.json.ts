import type { APIRoute } from 'astro';
import { BRANDS, PLANS } from '../../lib/data';
import { RULE_VERSION } from '../../lib/matching/engine';

// Static objective matching dataset endpoint (ZERO affiliate/promo fields!)
export const GET: APIRoute = () => {
  const payload = {
    ruleVersion: RULE_VERSION,
    brands: BRANDS.map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      hasDedicatedPage: b.hasDedicatedPage,
      deviceRule: b.deviceRule,
    })),
    plans: PLANS.map((p) => ({
      planId: p.planId,
      brandId: p.brandId,
      name: p.name,
      priceRaw: p.priceRaw,
      quotaRaw: p.quotaRaw,
      quotaGb: p.quotaGb,
      quotaPeriod: p.quotaPeriod,
      hasQuotaConflict: p.hasQuotaConflict,
      hasPriceConflict: p.hasPriceConflict,
      isCustom: p.isCustom,
      isHistory: p.isHistory,
      branches: p.branches,
      deviceRule: p.deviceRule,
      conflictNote: p.conflictNote ?? null,
    })),
  };

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
