import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'src', 'data', 'approved');
const brands = JSON.parse(fs.readFileSync(path.join(dataDir, 'brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(dataDir, 'plans.json'), 'utf8'));

const brandHasMonthly = new Map(brands.map((b) => [b.id, b.hasMonthlyPlan]));
const withBranches = plans.filter((p) => p.branches.length > 0);
let mOnly = 0, aOnly = 0, both = 0, neither = 0, aOnlyBrandHasM = 0;

for (const p of withBranches) {
  const cycles = new Set(p.branches.map((b) => b.cycle));
  const m = cycles.has('月');
  const a = cycles.has('年');
  if (m && a) both++;
  else if (m) mOnly++;
  else if (a) {
    aOnly++;
    if (brandHasMonthly.get(p.brandId)) aOnlyBrandHasM++;
  } else neither++;
}

const annualTotal = aOnly + both;
console.log(JSON.stringify({
  status: 'PASS',
  totalPlansWithBranches: withBranches.length,
  monthlyWithoutAnnual: mOnly,
  annualWithoutMonthly: aOnly,
  bothMonthlyAndAnnual: both,
  neitherMonthlyNorAnnual: neither,
  annualTotal,
  annualWithoutMonthlyPct: Number(((aOnly / annualTotal) * 100).toFixed(2)),
  annualOnlyBrandHasMonthly: aOnlyBrandHasM,
  annualOnlyBrandHasMonthlyPct: Number(((aOnlyBrandHasM / aOnly) * 100).toFixed(2)),
}, null, 2));
