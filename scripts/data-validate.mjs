import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const root = process.cwd();
const dataDir = path.join(root, 'src', 'data', 'approved');

const DeviceRuleSchema = z.object({
  rawText: z.string().nullable(),
  deviceBindLimit: z.number().nullable(),
  onlineIpLimit: z.number().nullable(),
  concurrentLimit: z.number().nullable(),
  unlimitedClaim: z.boolean(),
  hasConflict: z.boolean(),
  status: z.string(),
});

const BrandSchema = z.object({
  id: z.string().regex(/^JC-\d{3}$/),
  slug: z.string().min(1),
  name: z.string().min(1),
  promoGroup: z.boolean(),
  nonPromotional: z.boolean(),
  isPrimaryFeatured: z.boolean(),
  foundingYear: z.number().nullable(),
  deviceRule: DeviceRuleSchema,
  planCount: z.number().int().nonnegative(),
});

const BranchSchema = z.object({
  offerId: z.string().min(1),
  currency: z.string(),
  amount: z.number().nullable(),
  cycle: z.string(),
  cycleMonths: z.number().nullable(),
  equivalentMonthly: z.number().nullable(),
  trueMonthly: z.number().nullable(),
});

const PlanSchema = z.object({
  planId: z.string().regex(/^JC-\d{3}-P\d{2}$/),
  brandId: z.string().regex(/^JC-\d{3}$/),
  name: z.string().min(1),
  priceRaw: z.string(),
  quotaRaw: z.string(),
  quotaGb: z.number().nullable(),
  hasQuotaConflict: z.boolean(),
  hasPriceConflict: z.boolean(),
  branches: z.array(BranchSchema),
  deviceRule: DeviceRuleSchema,
});

const brands = JSON.parse(fs.readFileSync(path.join(dataDir, 'brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(dataDir, 'plans.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(dataDir, 'clients.json'), 'utf8'));
const affiliates = JSON.parse(fs.readFileSync(path.join(dataDir, 'affiliates.json'), 'utf8'));

const errors = [];
for (const b of brands) {
  const r = BrandSchema.safeParse(b);
  if (!r.success) errors.push(`Brand ${b.id}: ${r.error.message}`);
  if (b.promoGroup && b.nonPromotional) errors.push(`Brand ${b.id}: promoGroup & nonPromotional both true`);
}
for (const p of plans) {
  const r = PlanSchema.safeParse(p);
  if (!r.success) errors.push(`Plan ${p.planId}: ${r.error.message}`);
}
// Hard invariant: JC-030-P11 must stay frozen with quotaGb=null
const p30 = plans.find((p) => p.planId === 'JC-030-P11');
if (!p30 || !p30.hasQuotaConflict || p30.quotaGb !== null) {
  errors.push('JC-030-P11 conflict invariant broken!');
}
// Hard invariant: JC-035..JC-079 must NEVER appear in affiliates.json
for (const bid of Object.keys(affiliates)) {
  const n = Number(bid.split('-')[1]);
  if (n >= 35) errors.push(`Non-promo brand ${bid} leaked into affiliates.json!`);
}

console.log(`[data:validate] brands=${brands.length} plans=${plans.length} clients=${clients.length} affiliates=${Object.keys(affiliates).length} errors=${errors.length}`);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('[data:validate] PASS');
