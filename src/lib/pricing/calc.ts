export interface PriceCalcInput {
  currency: 'CNY' | 'USD';
  amount: number | null;
  cycle: '月' | '季' | '半年' | '年' | '两年' | '三年' | '次' | '天';
  canBuyMonthly: boolean;
  monthlyPrice?: number | null;
  renewalAmount?: number | null;
  discountCode?: string | null;
  discountExpired?: boolean;
}

export interface PriceCalcResult {
  valid: boolean;
  currency: 'CNY' | 'USD';
  firstPayment: number | null;
  cycleMonths: number | null;
  equivalentMonthly: number | null;
  actualMonthly: number | null;
  monthlySelectable: boolean;
  eligibleForTrueMonthlyList: boolean;
  renewalAmount: number | null;
  warnings: string[];
}

export const CYCLE_MONTH_MAP: Record<string, number | null> = {
  月: 1,
  季: 3,
  半年: 6,
  年: 12,
  两年: 24,
  三年: 36,
  次: null,
  天: null,
};

export function calculatePlanPrice(input: PriceCalcInput): PriceCalcResult {
  const warnings: string[] = [];
  if (input.amount === null || !Number.isFinite(input.amount) || input.amount < 0) {
    return {
      valid: false,
      currency: input.currency,
      firstPayment: null,
      cycleMonths: CYCLE_MONTH_MAP[input.cycle] ?? null,
      equivalentMonthly: null,
      actualMonthly: null,
      monthlySelectable: false,
      eligibleForTrueMonthlyList: false,
      renewalAmount: null,
      warnings: ['价格未知或格式无效，无法参与排序与折算。'],
    };
  }

  const months = CYCLE_MONTH_MAP[input.cycle] ?? null;
  const firstPayment = round2(input.amount);
  const equivalentMonthly = months && months > 0 ? round2(firstPayment / months) : null;

  let actualMonthly: number | null = null;
  if (input.cycle === '月') {
    actualMonthly = firstPayment;
  } else if (input.canBuyMonthly && input.monthlyPrice != null && Number.isFinite(input.monthlyPrice) && input.monthlyPrice >= 0) {
    actualMonthly = round2(input.monthlyPrice);
  }

  const eligibleForTrueMonthlyList = input.cycle === '月' || (input.canBuyMonthly && actualMonthly !== null);

  if (input.cycle !== '月' && !input.canBuyMonthly) {
    warnings.push(`当前按${input.cycle}付款，不支持单月购买；折算月均仅用于周期成本参考，不进入真实月付榜。`);
  }
  if (input.discountExpired) {
    warnings.push('优惠已过期，已按原价口径计算，不叠加过期折扣。');
  }
  if (input.currency !== 'CNY') {
    warnings.push('非人民币报价（' + input.currency + '）：未提供同日可靠汇率前不与人民币套餐直接合并排序。');
  }

  return {
    valid: true,
    currency: input.currency,
    firstPayment,
    cycleMonths: months,
    equivalentMonthly,
    actualMonthly,
    monthlySelectable: input.canBuyMonthly || input.cycle === '月',
    eligibleForTrueMonthlyList,
    renewalAmount:
      input.renewalAmount != null && Number.isFinite(input.renewalAmount) && input.renewalAmount >= 0
        ? round2(input.renewalAmount)
        : null,
    warnings,
  };
}

export interface TrafficCalcInput {
  mode: 'actual_to_billed' | 'already_billed';
  dailyGb?: number;
  days?: number;
  directGb?: number;
  multiplier: number;
  planQuotaGb?: number | null;
}

export interface TrafficCalcResult {
  valid: boolean;
  actualGb: number | null;
  billedGb: number | null;
  remainingGb: number | null;
  utilizationPct: number | null;
  warnings: string[];
}

export function calculateTraffic(input: TrafficCalcInput): TrafficCalcResult {
  const warnings: string[] = [];
  const mult = Number.isFinite(input.multiplier) && input.multiplier > 0 ? input.multiplier : NaN;
  if (Number.isNaN(mult)) {
    return { valid: false, actualGb: null, billedGb: null, remainingGb: null, utilizationPct: null, warnings: ['倍率必须为大于 0 的数字。'] };
  }

  let baseGb: number;
  if (input.directGb !== undefined) {
    if (!Number.isFinite(input.directGb) || input.directGb < 0) {
      return { valid: false, actualGb: null, billedGb: null, remainingGb: null, utilizationPct: null, warnings: ['流量必须为非负数。'] };
    }
    baseGb = input.directGb;
  } else {
    const daily = input.dailyGb ?? 0;
    const days = input.days ?? 30;
    if (!Number.isFinite(daily) || daily < 0 || !Number.isFinite(days) || days < 0) {
      return { valid: false, actualGb: null, billedGb: null, remainingGb: null, utilizationPct: null, warnings: ['日均流量与天数必须为非负数。'] };
    }
    baseGb = daily * days;
  }

  let actualGb: number;
  let billedGb: number;

  if (input.mode === 'already_billed') {
    // CRITICAL RULE: already-billed traffic MUST NOT be multiplied again!
    billedGb = round2(baseGb);
    actualGb = round2(baseGb / mult);
    warnings.push('输入值已标记为“已计费流量”，不再二次乘以倍率。');
  } else {
    actualGb = round2(baseGb);
    billedGb = round2(baseGb * mult);
  }

  let remainingGb: number | null = null;
  let utilizationPct: number | null = null;
  if (input.planQuotaGb != null && Number.isFinite(input.planQuotaGb) && input.planQuotaGb > 0) {
    remainingGb = round2(input.planQuotaGb - billedGb);
    utilizationPct = round2((billedGb / input.planQuotaGb) * 100);
    if (remainingGb < 0) {
      warnings.push(`预计已计费流量超出套餐额度 ${round2(Math.abs(remainingGb))} GB。`);
    }
  }

  return { valid: true, actualGb, billedGb, remainingGb, utilizationPct, warnings };
}

export function calculateSuccessRate(success: number, failed: number, notRun: number): {
  validExecutions: number;
  successRatePct: number | null;
  notRunCount: number;
  note: string;
} {
  const s = Math.max(0, Math.floor(success));
  const f = Math.max(0, Math.floor(failed));
  const n = Math.max(0, Math.floor(notRun));
  const validExecutions = s + f;
  if (validExecutions === 0) {
    return {
      validExecutions: 0,
      successRatePct: null,
      notRunCount: n,
      note: '无有效执行样本，成功率记为未知（null），不计入 0% 或 100%。',
    };
  }
  return {
    validExecutions,
    successRatePct: round2((s / validExecutions) * 100),
    notRunCount: n,
    note: '成功率 = 成功数 ÷ (成功数 + 失败数)；未执行样本不计入分母。',
  };
}

export function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}
