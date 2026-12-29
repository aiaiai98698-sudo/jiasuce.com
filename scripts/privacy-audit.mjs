import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');
const outDir = path.join(process.cwd(), 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });

const forbiddenPatterns = [
  { name: 'local_macos_path', re: /\/Users\/[A-Za-z0-9._-]+/ },
  { name: 'local_win_path', re: /[A-Z]:\\Users\\/ },
  { name: 'private_source_leak', re: /通用机场品牌数据库_V4\.1\.1_项目方核实通过版\.txt/ },
  { name: 'test_fixture_marker', re: /__PRIVATE_TEST_MARKER__|测试候选词_\d+_设备_/ },
  { name: 'secret_key_hint', re: /(?:OPENAI_API_KEY|AWS_SECRET_ACCESS_KEY|BEGIN PRIVATE KEY)/ },
];

const scanExt = new Set(['.html', '.js', '.mjs', '.json', '.xml', '.txt', '.css']);
const errors = [];
let scanned = 0;

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (scanExt.has(path.extname(entry.name).toLowerCase())) {
      scanned++;
      const text = fs.readFileSync(full, 'utf8');
      for (const pat of forbiddenPatterns) {
        if (pat.re.test(text)) {
          errors.push(`${path.relative(distDir, full)}: matched forbidden pattern ${pat.name}`);
        }
      }
    }
  }
}

walk(distDir);

// Ensure private/ folder is NEVER copied inside dist/
if (fs.existsSync(path.join(distDir, 'private'))) {
  errors.push('CRITICAL: dist/private directory exists!');
}

// Check repo source/scripts/docs for accidental /Users/ absolute paths
const repoCheckDirs = ['src', 'scripts', 'tests', 'public'];
for (const d of repoCheckDirs) {
  const fullD = path.join(process.cwd(), d);
  if (!fs.existsSync(fullD)) continue;
  const check = (p) => {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const fp = path.join(p, e.name);
      if (e.isDirectory()) check(fp);
      else if (/\.(ts|js|mjs|py|astro|css|md|json|txt)$/i.test(e.name)) {
        const txt = fs.readFileSync(fp, 'utf8');
        if (/\/Users\/mac\//.test(txt)) {
          errors.push(`repo file contains local absolute path: ${path.relative(process.cwd(), fp)}`);
        }
      }
    }
  };
  check(fullD);
}

fs.writeFileSync(path.join(outDir, 'PRIVACY-AUDIT.json'), JSON.stringify({ scannedFiles: scanned, errors }, null, 2));
console.log(`[privacy:audit] Scanned ${scanned} dist files + repo dirs. Errors=${errors.length}`);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
