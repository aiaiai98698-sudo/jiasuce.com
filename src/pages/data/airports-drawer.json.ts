import type { APIRoute } from 'astro';
import { BRANDS, PLANS } from '../../lib/data';
import { deviceStatusLabel } from '../../lib/matching/engine';

// Static objective brand-to-plans drawer endpoint (ZERO affiliate/promo URLs!)
export const GET: APIRoute = () => {
  const payload = BRANDS.reduce<Record<string, unknown>>((acc, b) => {
    const bps = PLANS.filter((p) => p.brandId === b.id).map((p) => ({
      planId: p.planId,
      name: p.name,
      priceRaw: p.priceRaw,
      quotaRaw: p.quotaRaw,
      hasPriceConflict: p.hasPriceConflict,
      hasQuotaConflict: p.hasQuotaConflict,
      isCustom: p.isCustom,
      isHistory: p.isHistory,
      conflictNote: p.conflictNote ?? null,
      branches: p.branches.length,
    }));
    acc[b.id] = {
      id: b.id,
      name: b.name,
      promoGroup: b.promoGroup,
      foundingYear: b.foundingYearConflict ? '年份冲突（2022/2023）' : (b.foundingYear ? `${b.foundingYear} 年` : '未注明'),
      summary: b.summary ?? '详见原始授权资料',
      researchAngle: b.researchAngle,
      deviceText: `${deviceStatusLabel(b.deviceRule.status)}${b.deviceRule.deviceBindLimit ? `（${b.deviceRule.deviceBindLimit}台）` : ''}${b.deviceRule.rawText ? ` — ${b.deviceRule.rawText}` : ''}`,
      routeClaim: b.routeClaimRaw ?? '未注明',
      regionClaim: b.regionClaimRaw ?? '未注明',
      saleStatus: b.saleStatus === 'historical_only' ? '仅历史留档' : '在售待实核',
      dedicatedUrl: `/brands/${b.slug}/`,
      plans: bps,
    };
    return acc;
  }, {});

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
