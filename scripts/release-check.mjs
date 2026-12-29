import { spawnSync } from 'node:child_process';

const steps = [
  ['data:validate', ['run', 'data:validate']],
  ['research:recalculate', ['run', 'research:recalculate']],
  ['content:audit', ['run', 'content:audit']],
  ['links:audit', ['run', 'links:audit']],
  ['seo:audit', ['run', 'seo:audit']],
  ['privacy:audit', ['run', 'privacy:audit']],
  ['test', ['test']],
];

for (const [name, args] of steps) {
  console.log(`\n=== release:check -> ${name} ===`);
  const res = spawnSync('npm', args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    console.error(`\n[release:check] FAILED at ${name}`);
    process.exit(res.status ?? 1);
  }
}

console.log('\n[release:check] ALL GATES PASSED');
