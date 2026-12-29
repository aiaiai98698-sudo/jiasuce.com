import type { APIRoute } from 'astro';
import { BRANDS, PLANS, CLIENTS, formatPlatformZh } from '../../lib/data';
import { deviceStatusLabel } from '../../lib/matching/engine';

// Static objective search index endpoint (ZERO affiliate/promo URLs!)
export const GET: APIRoute = () => {
  const brandMap = new Map(BRANDS.map((b) => [b.id, b]));
  const payload = {
    brands: BRANDS.map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      url: `/brands/${b.slug}/`,
      angle: b.researchAngle,
      device: deviceStatusLabel(b.deviceRule.status) + (b.deviceRule.deviceBindLimit ? `(${b.deviceRule.deviceBindLimit}台)` : ''),
      route: b.routeTagsClaimed.join(' '),
      planCount: b.planCount,
      promoGroup: b.promoGroup,
    })),
    plans: PLANS.map((p) => {
      const b = brandMap.get(p.brandId);
      return {
        id: p.planId,
        brandName: b?.name ?? p.brandId,
        url: b ? `/brands/${b.slug}/` : '/airports/',
        name: p.name,
        price: p.priceRaw,
        quota: p.quotaRaw,
        conflict: p.hasPriceConflict || p.hasQuotaConflict,
      };
    }),
    clients: CLIENTS.map((c) => ({
      id: c.id,
      name: c.name,
      url: c.url,
      platforms: c.platforms.map(formatPlatformZh).join(' / '),
      cores: c.cores.join(' / '),
      q: c.primaryQuestion,
    })),
  };

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
