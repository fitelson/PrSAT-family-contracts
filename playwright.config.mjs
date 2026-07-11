import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'
import { getProfile } from './profiles.mjs'

const appDir = process.env.PRSAT_APP_DIR
const profileName = process.env.PRSAT_PROFILE

if (!appDir || !profileName) {
  throw new Error('Run through `npm run test:app -- <profile> <app-directory>`.')
}

getProfile(profileName)

const port = Number(process.env.PRSAT_PORT ?? 5173)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: true,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port}`,
    cwd: path.resolve(appDir),
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
