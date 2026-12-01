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
  regular: 'regular-toggle',
  modelTable: 'model-table',
  evalRow: 'eval-single-0',
  evalInput: 'eval-input',
  evalOutput: 'eval-output',
  variableValue: name => `variable-value-${name}`,
})

const load = async page => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page).toHaveTitle(profile.title)
  await expect(page.getByTestId(ids.z3Status)).toBeEmpty({ timeout: DEFAULT_TIMEOUT })
}

const input = page => page.getByTestId(ids.constraint).getByTestId(ids.input)
const row = (page, index) => page.getByTestId(`constraints-single-${index}`).getByTestId(ids.input)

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

// Contracts from the December 2026 PrSAT 3.0 code review. Each one failed in
// every family app before the fix.

test('treats an upper-case letter outside a probability as a syntax error', async ({ page }) => {
  const button = page.getByTestId(ids.findModel)
  await input(page).fill(`${profile.probability('A')} = 1/2`)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
  // A sentence letter missing its probability must not be read as a free real variable.
  await input(page).fill(`${profile.probability('A')} > B`)
  await page.waitForTimeout(500)
  await expect(button).toBeDisabled()
  await input(page).fill(`${profile.probability('A')} > x`)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
})

test('does not enable Find Model when Regular is ticked on an invalid input', async ({ page }) => {
  test.skip(!profile.regular, 'this app has no Regular option')
  const button = page.getByTestId(ids.findModel)
  await input(page).fill('not a valid constraint')
  await page.waitForTimeout(500)
  await expect(button).toBeDisabled()
  await page.getByTestId(ids.regular).check()
  await expect(button).toBeDisabled()
  await page.getByTestId(ids.regular).uncheck()
  await expect(button).toBeDisabled()
  await expect(page.locator('.global-error')).toBeHidden()
})

test('clears the previous model when a later solve fails', async ({ page }) => {
  await solve(page, `${profile.probability('A')} = 1/2`, SAT)
  await expect(page.getByTestId(ids.modelTable)).toBeVisible()
  const letters = 'A \\/ B \\/ C \\/ D \\/ E \\/ F \\/ G \\/ H \\/ I \\/ J \\/ K \\/ L \\/ M'
  await input(page).fill(`${profile.probability(letters)} = 1`)
  const button = page.getByTestId(ids.findModel)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
  await button.click()
  await expect(page.getByTestId(ids.state)).toContainText(/at most 12 distinct sentence letters/i, {
    timeout: DEFAULT_TIMEOUT,
  })
  await expect(page.getByTestId(ids.modelTable)).toHaveCount(0)
})

test('shows the values of real variables with the model', async ({ page }) => {
  await solve(page, 'x^2 = 2 & x > 0', SAT)
  await expect(page.getByTestId(ids.variableValue('x'))).toContainText('1.4142')
})

test('displays large exact values without rounding', async ({ page }) => {
  await solve(page, 'x = 12345678901234567891/100000000000000000000', SAT)
  await expect(page.getByTestId(ids.variableValue('x'))).toContainText('12345678901234567891')
})

test('evaluates a variable the solver left unassigned', async ({ page }) => {
  await solve(page, `${profile.probability('A')} = 1/2 & 0*x = 0`, SAT)
  await page.getByTestId(ids.evalRow).getByTestId(ids.evalInput).fill('x')
  const output = page.getByTestId(ids.evalRow).getByTestId(ids.evalOutput)
  await expect(output).toContainText('⟾', { timeout: DEFAULT_TIMEOUT })
  await expect(output).not.toContainText('Exception')
})

test('keeps both rows when Backspace is pressed at the start of the first row', async ({ page }) => {
  await row(page, 0).fill('1 = 1')
  await row(page, 0).press('End')
  await row(page, 0).press('Enter')
  await row(page, 1).fill('2 = 2')
  await page.waitForTimeout(500)
  await row(page, 0).focus()
  // Set the caret directly: the Home key does not move it on every platform.
  await row(page, 0).evaluate(element => element.setSelectionRange(0, 0))
  await row(page, 0).press('Backspace')
  await page.waitForTimeout(500)
  await expect(row(page, 0)).toHaveValue('1 = 1')
  await expect(row(page, 1)).toHaveValue('2 = 2')
})

test('keeps solving after many solves in one session', async ({ page }) => {
  // One Z3 context per solve exhausted Z3's memory after about 186 solves.
  test.setTimeout(6 * 60_000)
  const button = page.getByTestId(ids.findModel)
  const state = page.getByTestId(ids.state)
  await input(page).fill(`${profile.probability('A')} = 1/2`)
  await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
  for (let i = 0; i < 260; i++) {
    // The click waits for the button to be enabled, so each one is a new solve.
    await button.click()
    await expect(button).toBeEnabled({ timeout: DEFAULT_TIMEOUT })
    await expect(state).toContainText(SAT, { timeout: DEFAULT_TIMEOUT })
  }
  await expect(page.locator('.global-error')).toBeHidden()
})
