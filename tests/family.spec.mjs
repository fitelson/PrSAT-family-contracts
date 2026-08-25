import { expect, test } from '@playwright/test'
import { getProfile } from '../profiles.mjs'

const profile = getProfile(process.env.PRSAT_PROFILE)
const SAT = 'Constraints are SATisfiable!'
const UNSAT = 'Constraints are UNSATisfiable!'
const DEFAULT_TIMEOUT = 30_000

const ids = Object.freeze({
  constraint: 'constraints-single-0',
  input: 'constraints-input',
  findModel: 'find-model',
  state: 'state-display',
  timeout: 'timeout-seconds',
  z3Status: 'z3-status',
})

const load = async page => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page).toHaveTitle(profile.title)
  await expect(page.getByTestId(ids.z3Status)).toBeEmpty({ timeout: DEFAULT_TIMEOUT })
}

const input = page => page.getByTestId(ids.constraint).getByTestId(ids.input)

const solve = async (page, constraint, expected) => {
  await input(page).fill(constraint)
  const button = page.getByTestId(ids.findModel)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
  await button.click()
  await expect(page.getByTestId(ids.state)).toContainText(expected, { timeout: DEFAULT_TIMEOUT })
}

test.beforeEach(async ({ page }) => load(page))

test('preserves integers beyond JavaScript safe range', async ({ page }) => {
  await solve(page, 'x = 9007199254740993 & x != 9007199254740992', SAT)
})

test('uses exact decimal arithmetic', async ({ page }) => {
  await solve(page, '0.1 + 0.2 = 0.3', SAT)
})

test('preserves nested division grouping', async ({ page }) => {
  await solve(page, '1 / (2 / 4) = 2', SAT)
})

test('supports negative integer powers', async ({ page }) => {
  await solve(page, '2^(-3) = 0.125', SAT)
})

test('respects conventional conjunction/disjunction precedence', async ({ page }) => {
  await solve(page, '(1 = 1) \\/ (1 = 0) & (1 = 0)', SAT)
})

test('invalidates a parsed constraint as soon as editing begins', async ({ page }) => {
  const field = input(page)
  const button = page.getByTestId(ids.findModel)
  await field.fill(`${profile.probability('A')} = 1`)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
  await field.fill('not a valid constraint')
  await expect(button).toBeDisabled()
})

test('restores the default timeout after an empty edit', async ({ page }) => {
  const timeout = page.getByTestId(ids.timeout)
  await timeout.fill('')
  await timeout.blur()
  await expect(timeout).toHaveValue('60')
  await solve(page, '1 = 1', SAT)
})

test('rejects oversized truth tables without freezing', async ({ page }) => {
  const letters = 'A \\/ B \\/ C \\/ D \\/ E \\/ F \\/ G \\/ H \\/ I \\/ J \\/ K \\/ L \\/ M'
  await input(page).fill(`${profile.probability(letters)} = 1`)
  const button = page.getByTestId(ids.findModel)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
  await button.click()
  await expect(page.getByTestId(ids.state)).toContainText(/at most 12 distinct sentence letters/i, {
    timeout: DEFAULT_TIMEOUT,
  })
  await expect(page.getByTestId(ids.state)).not.toContainText(UNSAT)
})
