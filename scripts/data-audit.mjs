import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'src', 'data', 'approved');
const outDir = path.join(root, 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });

const brands = JSON.parse(fs.readFileSync(path.join(dataDir, 'brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(dataDir, 'plans.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(dataDir, 'clients.json'), 'utf8'));

fs.writeFileSync(path.join(outDir, 'BRAND-REGISTRY.json'), JSON.stringify(brands, null, 2));
fs.writeFileSync(path.join(outDir, 'PLAN-REGISTRY.json'), JSON.stringify(plans, null, 2));
fs.writeFileSync(
  path.join(outDir, 'DEVICE-RULES.json'),
  JSON.stringify(brands.map((b) => ({ id: b.id, name: b.name, deviceRule: b.deviceRule })), null, 2),
);
fs.writeFileSync(path.join(outDir, 'CLIENT-COMPATIBILITY.json'), JSON.stringify(clients, null, 2));

console.log(`[data:audit] Exported BRAND-REGISTRY (${brands.length}), PLAN-REGISTRY (${plans.length}), DEVICE-RULES (${brands.length}), CLIENT-COMPATIBILITY (${clients.length}).`);
