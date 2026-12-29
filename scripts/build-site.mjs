import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] === 'preview' ? 'preview' : 'production';
const indexable = mode === 'preview' ? 'false' : (process.env.INDEXABLE ?? 'true');
const promoEnabled = process.env.PROMO_ENABLED ?? 'true';

console.log(`[build-site] mode=${mode} INDEXABLE=${indexable} PROMO_ENABLED=${promoEnabled}`);

const env = {
  ...process.env,
  INDEXABLE: indexable,
  PROMO_ENABLED: promoEnabled,
};

const run = (cmd, args) => {
  const res = spawnSync(cmd, args, { stdio: 'inherit', env, shell: process.platform === 'win32' });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
};

run('npx', ['astro', 'build']);
run('npx', ['pagefind', '--site', 'dist', '--output-path', 'dist/pagefind']);

// Stamp build manifest for privacy/audit traceability (relative info only)
const manifest = {
  mode,
  indexable: indexable !== 'false',
  promoEnabled: promoEnabled !== 'false',
  builtAt: new Date().toISOString().slice(0, 10),
};
fs.mkdirSync(path.join(process.cwd(), 'private', 'reports'), { recursive: true });
fs.writeFileSync(path.join(process.cwd(), 'private', 'reports', 'LAST-BUILD.json'), JSON.stringify(manifest, null, 2));
console.log('[build-site] Build + Pagefind index completed:', manifest);
