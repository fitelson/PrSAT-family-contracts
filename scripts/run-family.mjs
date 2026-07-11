import { spawnSync } from 'node:child_process'

const root = process.env.PRSAT_FAMILY_ROOT
if (!root) {
  console.error('Set PRSAT_FAMILY_ROOT to the directory containing the four application checkouts.')
  process.exit(2)
}

const apps = [
  ['prsat-3.0', 'PrSAT 3.0/PrSAT-main'],
  ['prsat-3.1-experimental', 'PrSAT 3.1 (experimental)'],
  ['prsat-3.1-public', 'PrSAT 3.1 Z3 public'],
  ['poppersat', 'PopperSAT-main'],
]

for (const [profile, relativePath] of apps) {
  console.log(`\n=== ${profile} ===`)
  const result = spawnSync(
    process.execPath,
    ['scripts/run-app.mjs', profile, `${root}/${relativePath}`],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) process.exit(result.status ?? 1)
}
