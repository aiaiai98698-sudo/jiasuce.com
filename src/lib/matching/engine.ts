export type MatchStatus = 'MATCH' | 'CONDITIONAL' | 'INCOMPATIBLE' | 'UNKNOWN';

export interface DeviceRuleData {
  rawText: string | null;
  deviceBindLimit: number | null;
  onlineIpLimit: number | null;
  concurrentLimit: number | null;
  unlimitedClaim: boolean;
  hasConflict: boolean;
  status: string;
}

export interface PlanBranchData {
  offerId: string;
  currency: string;
  currencyRaw: string;
  amount: number | null;
  cycle: string;
  cycleMonths: number | null;
  equivalentMonthly: number | null;
  trueMonthly: number | null;
  statusRaw: string;
}

export interface PlanData {
  planId: string;
  brandId: string;
  name: string;
  priceRaw: string;
  quotaRaw: string;
  quotaGb: number | null;
  quotaPeriod: string | null;
  quotaUnit: string | null;
  hasQuotaConflict: boolean;
  hasPriceConflict: boolean;
  isCustom: boolean;
  isHistory: boolean;
  statusRaw: string;
  branches: PlanBranchData[];
  multiplier: number | null;
  resetRule: string | null;
  deviceRule: DeviceRuleData;
  conflictNote?: string;
}

export interface BrandData {
  id: string;
  slug: string;
  name: string;
  promoGroup: boolean;
  nonPromotional: boolean;
  isPrimaryFeatured: boolean;
  foundingYear: number | null;
  foundingYearRaw: string | null;
  foundingYearConflict: boolean;
  summary: string | null;
  researchAngle: string;
  targetReader?: string | null;
  notApplicableNote?: string | null;
  decisionLimit?: string | null;
  riskNote?: string | null;
  aiClaim?: string | null;
  streamingClaim?: string | null;
  suggestedPath: string;
  hasDedicatedPage: boolean;
  sourceCollectedOn: string;
  verificationStatus: string;
  saleStatus: string;
  routeClaimRaw: string | null;
  routeTagsClaimed: string[];
  regionClaimRaw: string | null;
  deviceRule: DeviceRuleData;
  hasClientSection: boolean;
  planCount: number;
  hasMonthlyPlan: boolean;
  hasAnnualPlan: boolean;
  multiplierClaimed: number | null;
  realTestStatus: string;
}

export interface MatchInput {
  os: string;
  deviceCount: number;
  concurrentOnline: number;
  scenario: string;
  monthlyBudgetCny: number | null;
  maxFirstPaymentCny: number | null;
  monthlyTrafficGb: number | null;
  cyclePreference: 'any' | 'monthly' | 'annual' | 'traffic_pack';
  clientSlug?: string | null;
}

export interface MatchResult {
  ruleVersion: string;
  planId: string;
  brandId: string;
  brandName: string;
  planName: string;
  status: MatchStatus;
  reasons: string[];
  warnings: string[];
  selectedBranch: PlanBranchData | null;
  deviceRule: DeviceRuleData;
  quotaGb: number | null;
  quotaPeriod: string | null;
  objectiveSortKey: number;
}

export const RULE_VERSION = '2026.12.28-v1';

/**
 * Pure objective matching engine.
 * CRITICAL INVARIANT:
 * - Never accepts affiliate / promo / commission fields.
 * - Turning promos off yields bit-identical MATCH results and ordering.
 * - Missing device rules NEVER resolve to unlimited.
 * - IP limit is NEVER conflated with device bind limit.
 */
export function evaluatePlanMatch(
  plan: PlanData,
  brand: BrandData,
  input: MatchInput,
): MatchResult {
  const reasons: string[] = [];
  const warnings: string[] = [];
  let status: MatchStatus = 'MATCH';

  const markConditional = (msg: string) => {
    warnings.push(msg);
    if (status === 'MATCH') status = 'CONDITIONAL';
  };
  const markUnknown = (msg: string) => {
    warnings.push(msg);
    if (status === 'MATCH' || status === 'CONDITIONAL') status = 'UNKNOWN';
  };
  const markIncompatible = (msg: string) => {
    reasons.push(msg);
    status = 'INCOMPATIBLE';
  };

  // Historical / custom plan gating
  if (plan.isHistory) {
    markIncompatible('历史存档记录，不代表当前可购方案。');
  }
  if (plan.isCustom) {
    markConditional('定制/展示价套餐，具体权益与周期需单独确认。');
  }

  // Conflicts freeze decisive verdicts
  if (plan.hasPriceConflict) {
    markUnknown('该套餐存在价格口径冲突或待确认项，未核实前不作确定推荐。');
  }
  if (plan.hasQuotaConflict) {
    markUnknown(plan.conflictNote || '该套餐存在流量额度冲突，未核实前不参与容量排序。');
  }

  // Device rule check (strict separation of deviceBindLimit vs onlineIpLimit vs unknown)
  const dr = plan.deviceRule?.status !== 'unknown' ? plan.deviceRule : brand.deviceRule;
  if (dr.hasConflict || dr.status === 'conflict') {
    markUnknown('品牌/套餐设备限制资料存在分歧，已冻结自动适配判定。');
  } else if (dr.deviceBindLimit !== null) {
    if (input.deviceCount > dr.deviceBindLimit) {
      markIncompatible(`商家注明最多 ${dr.deviceBindLimit} 台设备，低于你的设备数量（${input.deviceCount} 台）。`);
    } else {
      reasons.push(`商家注明设备上限 ${dr.deviceBindLimit} 台，满足当前 ${input.deviceCount} 台需求（未经本站实测）。`);
    }
  } else if (dr.onlineIpLimit !== null) {
    // NEVER conflate online IP limit with device binding count!
    if (input.concurrentOnline > dr.onlineIpLimit) {
      markConditional(`资料仅注明同时在线 IP 上限为 ${dr.onlineIpLimit} 个，不同网络并发 ${input.concurrentOnline} 处可能受限；请注意 IP 上限不等同于设备绑定数。`);
    } else {
      markConditional(`资料注明在线 IP 上限 ${dr.onlineIpLimit} 个，但未明确设备绑定数量上限，请下单前核对。`);
    }
  } else if (dr.unlimitedClaim) {
    markConditional('商家页面声称“不限设备”，但未经本站实测且仍需核对合理使用条款与账号共享规则。');
  } else {
    // Unknown NEVER becomes unlimited!
    markUnknown('资料未注明设备或在线 IP 限制，禁止默认视为“无限设备”。');
  }

  // Client compatibility cannot be inferred solely from OS existence
  if (input.os && input.os !== 'any') {
    warnings.push(`所选系统（${input.os}）需在客户端兼容性工具中核对具体版本与套餐协议，不能由平台存在客户端直接推断完全兼容。`);
  }

  // Pick best matching branch for user's cycle preference (strictly CNY when comparing budget)
  const validBranches = plan.branches.filter((b) => b.amount !== null);
  let selectedBranch: PlanBranchData | null = null;

  if (validBranches.length === 0) {
    markUnknown('无可用标准报价分支。');
  } else {
    const byCycle = validBranches.filter((b) => {
      if (input.cyclePreference === 'monthly') return b.cycle === '月';
      if (input.cyclePreference === 'annual') return b.cycle === '年';
      if (input.cyclePreference === 'traffic_pack') return b.cycle === '次';
      return true;
    });
    if (byCycle.length === 0) {
      markIncompatible(`该套餐暂无符合「${cycleLabel(input.cyclePreference)}」偏好的报价分支。`);
      selectedBranch = validBranches[0];
    } else {
      selectedBranch = [...byCycle].sort((a, b) => (a.amount ?? 1e9) - (b.amount ?? 1e9))[0];
    }
  }

  // Currency & budget check
  if (selectedBranch && selectedBranch.amount !== null) {
    if (selectedBranch.currency !== 'CNY') {
      markConditional(`非人民币计价（${selectedBranch.currencyRaw}），未接入同日汇率前不与人民币预算硬比较。`);
    } else {
      if (input.maxFirstPaymentCny !== null && selectedBranch.amount > input.maxFirstPaymentCny) {
        markIncompatible(`首付金额 ${selectedBranch.amount} 元高于你的首付上限 ${input.maxFirstPaymentCny} 元。`);
      }
      const monthlyRef = selectedBranch.cycle === '月' ? selectedBranch.amount : selectedBranch.equivalentMonthly;
      if (input.monthlyBudgetCny !== null && monthlyRef !== null && monthlyRef > input.monthlyBudgetCny) {
        markIncompatible(`${selectedBranch.cycle === '月' ? '真实月付' : '折算月均'} ${monthlyRef} 元高于预算 ${input.monthlyBudgetCny} 元/月。`);
      }
    }
  }

  // Quota check
  if (input.monthlyTrafficGb !== null && input.monthlyTrafficGb > 0) {
    if (plan.hasQuotaConflict || plan.quotaGb === null) {
      markUnknown('流量额度缺失或存在冲突，无法完成流量达标判断。');
    } else if (plan.quotaPeriod === 'monthly') {
      if (plan.quotaGb < input.monthlyTrafficGb) {
        markIncompatible(`月额度 ${plan.quotaGb} GB 低于预计需求 ${input.monthlyTrafficGb} GB/月。`);
      } else {
        reasons.push(`标称月额度 ${plan.quotaGb} GB，满足预计用量 ${input.monthlyTrafficGb} GB/月。`);
      }
    } else if (plan.quotaPeriod === 'total') {
      if (plan.quotaGb < input.monthlyTrafficGb) {
        markConditional(`一次性总量包 ${plan.quotaGb} GB 小于单月预计用量，仅适合备用或短期。`);
      } else {
        reasons.push(`不限时总量包 ${plan.quotaGb} GB，用完即止，适合低频或备用场景。`);
      }
    }
  }

  // Strict objective sort key: status rank -> price (CNY) -> planId (deterministic, zero promo bias)
  const statusRank: Record<MatchStatus, number> = {
    MATCH: 0,
    CONDITIONAL: 1,
    UNKNOWN: 2,
    INCOMPATIBLE: 3,
  };
  const priceKey =
    selectedBranch && selectedBranch.currency === 'CNY' && selectedBranch.amount !== null
      ? selectedBranch.equivalentMonthly ?? selectedBranch.amount
      : 999999;
  const objectiveSortKey = statusRank[status] * 10000000 + Math.round(priceKey * 100);

  return {
    ruleVersion: RULE_VERSION,
    planId: plan.planId,
    brandId: brand.id,
    brandName: brand.name,
    planName: plan.name,
    status,
    reasons,
    warnings,
    selectedBranch,
    deviceRule: dr,
    quotaGb: plan.hasQuotaConflict ? null : plan.quotaGb,
    quotaPeriod: plan.quotaPeriod,
    objectiveSortKey,
  };
}

export function matchPlans(
  plans: PlanData[],
  brands: BrandData[],
  input: MatchInput,
): MatchResult[] {
  const brandMap = new Map(brands.map((b) => [b.id, b]));
  const results: MatchResult[] = [];
  for (const plan of plans) {
    const brand = brandMap.get(plan.brandId);
    if (!brand) continue;
    results.push(evaluatePlanMatch(plan, brand, input));
  }
  return results.sort((a, b) => a.objectiveSortKey - b.objectiveSortKey || a.planId.localeCompare(b.planId));
}

function cycleLabel(pref: string): string {
  switch (pref) {
    case 'monthly': return '月付';
    case 'annual': return '年付';
    case 'traffic_pack': return '不限时流量包';
    default: return '任意周期';
  }
}

export function deviceStatusLabel(status: string): string {
  switch (status) {
    case 'device_limited': return '明确设备上限';
    case 'ip_limited': return '仅注明在线IP上限';
    case 'unlimited_claim': return '商家称不限设备（待实测）';
    case 'conflict': return '资料冲突（冻结）';
    default: return '未注明（待核实）';
  }
}
