import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const PAGES = [
  '/', '/about', '/services', '/work', '/leadership', '/contact',
  '/privacy-policy', '/terms', '/nothing-here',
]

// WCAG 2.0 and 2.1, levels A and AA
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/** A short, readable list of what axe found, so a failure explains itself. */
function summarise(violations) {
  return violations.map((v) => ({
    rule: v.id,
    impact: v.impact,
    problem: v.help,
    elements: v.nodes.length,
    firstElement: v.nodes[0]?.target.join(' '),
    detail: v.nodes[0]?.failureSummary?.split('\n').slice(0, 3).join(' | '),
  }))
}

async function scan(page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  expect(summarise(results.violations)).toEqual([])
}

async function openPage(page, path) {
  // The scroll fade-in would make text briefly semi-transparent and give false contrast results
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
  await page.waitForLoadState('networkidle')
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
}

for (const path of PAGES) {
  test(`no detectable accessibility problems on ${path}`, async ({ page }) => {
    await openPage(page, path)
    await scan(page)
  })
}

test('the contact form is accessible while showing its error messages', async ({ page }) => {
  await openPage(page, '/contact')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByText('Please enter your name.')).toBeVisible()
  await scan(page)
})

test('the open mobile menu is accessible', async ({ page }) => {
  test.skip(page.viewportSize().width >= 1024, 'hamburger menu only')
  await openPage(page, '/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
  await scan(page)
})