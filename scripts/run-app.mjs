import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { getProfile } from '../profiles.mjs'

const [profileName, appDirArgument] = process.argv.slice(2)
if (!profileName || !appDirArgument) {
  console.error('Usage: npm run test:app -- <profile> <app-directory>')
  process.exit(2)
}

getProfile(profileName)
const appDir = path.resolve(appDirArgument)
const result = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['playwright', 'test', '--project', 'chromium'],
  {
    stdio: 'inherit',
    env: { ...process.env, PRSAT_PROFILE: profileName, PRSAT_APP_DIR: appDir },
  },
)

process.exit(result.status ?? 1)
