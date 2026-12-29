export interface SiteConfig {
  siteId: string;
  nameZh: string;
  nameEn: string;
  domain: string;
  siteUrl: string;
  slogan: string;
  telegram: string;
  primaryFeaturedBrandId: string;
  primaryFeaturedBrandName: string;
  indexable: boolean;
  promoEnabled: boolean;
  dataUpdatedAt: string;
  siteUpdatedAt: string;
}

const envIndexable =
  typeof process !== 'undefined' && process.env
    ? process.env.INDEXABLE !== 'false'
    : true;

const envPromo =
  typeof process !== 'undefined' && process.env
    ? process.env.PROMO_ENABLED !== 'false'
    : true;

export const SITE_CONFIG: SiteConfig = {
  siteId: 'jiasuce',
  nameZh: '加速测',
  nameEn: 'JiasuCe',
  domain: 'jiasuce.com',
  siteUrl: 'https://jiasuce.com',
  slogan: '你的设备，适合哪种机场？',
  telegram: '@XXFF555333',
  primaryFeaturedBrandId: 'JC-001',
  primaryFeaturedBrandName: '光速云',
  indexable: envIndexable,
  promoEnabled: envPromo,
  dataUpdatedAt: '2026-12-27',
  siteUpdatedAt: '2026-12-29',
};

export const DISCLOSURE_TEXT = '含推广链接，通过链接注册可能为本站带来佣金。';
export const BANNER_DISCLOSURE = '商业推广 · 可能获得佣金';

export function isBuildIndexable(): boolean {
  if (typeof __SITE_INDEXABLE__ !== 'undefined') return __SITE_INDEXABLE__;
  return SITE_CONFIG.indexable;
}

export function isPromoEnabled(): boolean {
  if (typeof __PROMO_ENABLED__ !== 'undefined') return __PROMO_ENABLED__;
  return SITE_CONFIG.promoEnabled;
}

declare global {
  const __SITE_INDEXABLE__: boolean | undefined;
  const __PROMO_ENABLED__: boolean | undefined;
}
