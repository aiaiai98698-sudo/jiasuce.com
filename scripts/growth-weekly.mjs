import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'src', 'data', 'approved');
const outDir = path.join(root, 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });

const brands = JSON.parse(fs.readFileSync(path.join(dataDir, 'brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(dataDir, 'plans.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(dataDir, 'clients.json'), 'utf8'));

const report = {
  runDate: new Date().toISOString().slice(0, 10),
  mode: 'offline_no_network_requests',
  scheduleConfigured: false,
  stats: {
    brandsTotal: brands.length,
    plansTotal: plans.length,
    clientsTotal: clients.length,
    priceConflictsFrozen: plans.filter((p) => p.hasPriceConflict).length,
    quotaConflictsFrozen: plans.filter((p) => p.hasQuotaConflict).length,
    unknownDeviceBrands: brands.filter((b) => b.deviceRule.status === 'unknown').length,
    clientsVerifyRequired: clients.filter((c) => c.maintenanceStatus === 'verify_required').length,
    unverifiedLiveBrands: brands.filter((b) => b.saleStatus === 'unverified_current').length,
  },
  nextActions: [
    '核验冲突套餐（含 JC-030-P11 与 14 条价格双值行）的新来源依据',
    '复核 35 家未注明设备限制品牌的最新条款',
    '导入获授权的 GSC / Bing 查询导出文件（如有）',
    '在获授权环境下安排晚高峰测速采样（当前 BLOCKED）',
  ],
};

fs.writeFileSync(path.join(outDir, 'SEARCH-GROWTH-REPORT.json'), JSON.stringify(report, null, 2));
console.log('[growth:weekly] Offline weekly check complete:', JSON.stringify(report.stats));
