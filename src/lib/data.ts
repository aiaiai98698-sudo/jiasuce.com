import brandsJson from '../data/approved/brands.json';
import plansJson from '../data/approved/plans.json';
import clientsJson from '../data/approved/clients.json';
import affiliatesJson from '../data/approved/affiliates.json';
import researchSummaryJson from '../data/approved/research-summary.json';
import type { BrandData, PlanData } from './matching/engine';
import { isPromoEnabled } from './site-config';

export interface ClientData {
  id: string;
  name: string;
  slug: string;
  url: string;
  isFlagship: boolean;
  platforms: string[];
  cores: string[];
  formats: string[];
  maintenanceStatus: string;
  officialRepo: string | null;
  primaryQuestion: string;
  titleDraft: string;
  h1Draft: string;
  descriptionDraft: string;
  aeoAnswer: string;
  originalDeliverable: string;
  troubleshootCandidate: string;
  compareCandidate: string;
  entityChain: string;
  verificationStatus: string;
  verifiedAt: string;
}

export interface AffiliateData {
  brandId: string;
  name: string;
  promoEnabled: boolean;
  nonPromotional: boolean;
  verificationStatus: string;
  verificationSource: string;
  confirmedOn: string;
  registerUrl: string | null;
  sourceField: string | null;
  couponCode: string | null;
  couponNote: string;
  disclosure: string;
  isPrimaryFeatured: boolean;
}

export const BRANDS = brandsJson as BrandData[];
export const PLANS = plansJson as PlanData[];
export const CLIENTS = clientsJson as ClientData[];
export const RESEARCH_SUMMARY = researchSummaryJson;

export function getBrandById(id: string): BrandData | undefined {
  return BRANDS.find((b) => b.id === id);
}

export function getPlansByBrand(brandId: string): PlanData[] {
  return PLANS.filter((p) => p.brandId === brandId);
}

export function getClientBySlug(slug: string): ClientData | undefined {
  return CLIENTS.find((c) => c.slug === slug);
}

/**
 * Isolated affiliate accessor.
 * Returns null whenever PROMO_ENABLED=false or brand is non-promotional (JC-035..JC-079).
 */
export function getAffiliateInfo(brandId: string): AffiliateData | null {
  if (!isPromoEnabled()) return null;
  const map = affiliatesJson as Record<string, AffiliateData>;
  const item = map[brandId];
  if (!item || !item.promoEnabled || item.nonPromotional || !item.registerUrl) return null;
  return item;
}

export function formatDateZh(isoOrDate: string | null | undefined): string {
  if (!isoOrDate) return '待核实';
  const m = String(isoOrDate).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : String(isoOrDate);
}

export function formatPlatformZh(p: string): string {
  const map: Record<string, string> = {
    windows: 'Windows',
    macos: 'macOS',
    android: 'Android',
    ios: 'iOS',
    linux: 'Linux',
    router: '路由器 / OpenWrt',
  };
  return map[p] ?? p;
}

export function maintenanceLabelZh(status: string): string {
  if (status === 'maintained') return '活跃维护';
  if (status === 'verify_required') return '需核验仓库状态';
  return '待核实';
}
