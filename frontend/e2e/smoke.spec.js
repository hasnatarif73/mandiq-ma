import { expect, test } from '@playwright/test'

const PAGES = [
  '/', '/about', '/services', '/work', '/leadership', '/contact',
  '/privacy-policy', '/terms', '/nothing-here',
]

// Below 1024px wide the navbar switches to the hamburger menu
const isDesktop = (page) => page.viewportSize().width >= 1024

test('the API and database are reachable through the site address', async ({ request }) => {
  const response = await request.get('/api/v1/health/')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok', database: 'ok' })
})

test('home page shows the hero and the services from the API', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('MANDIQ.MA | Marketing Agency in Narowal')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toContainText('Marketing with a clear purpose.')
  await expect(page.getByRole('heading', { name: 'Marketing Strategy', level: 3 })).toBeVisible()
})

test('Instagram and TikTok in the footer are different official links', async ({ page }) => {
  await page.goto('/')
  const footer = page.locator('footer')
  await expect(footer.getByRole('link', { name: /Instagram/ })).toHaveAttribute('href', 'https://instagram.com/mandiq.ma')
  await expect(footer.getByRole('link', { name: /TikTok/ })).toHaveAttribute('href', 'https://tiktok.com/@mandiq7')
})

test('the unnamed retail chain stays unnamed on the work page', async ({ page }) => {
  await page.goto('/work')
  // Wait for the API data (the project count line) before checking the cards
  await expect(page.getByRole('status')).toContainText(/\d+ projects?/, { timeout: 15000 })
  await expect(page.getByText('Retail chain, five branches')).toBeVisible()
  await expect(page.getByText('Bunjoja', { exact: false }).first()).toBeVisible()
  await expect(page.locator('body')).not.toContainText('Smart Cash')
})

test('draft legal pages ask search engines not to index them', async ({ page }) => {
  await page.goto('/privacy-policy')
  await expect(page.getByRole('note')).toContainText('Draft for review')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
})

test('an unknown address shows the custom 404 inside the layout', async ({ page }) => {
  await page.goto('/nothing-here')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/doesn.t exist/)
  await expect(page.locator('header')).toBeVisible()
  await expect(page.locator('footer')).toBeVisible()
})

test('page titles change with the page', async ({ page }) => {
  await page.goto('/services')
  await expect(page).toHaveTitle('Services | MANDIQ.MA')
})

test('keyboard users can use the skip link', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible()
})

test('desktop navigation changes page without a full reload', async ({ page }) => {
  test.skip(!isDesktop(page), 'desktop navbar only')
  await page.goto('/')
  await page.evaluate(() => { window.__marker = 'still here' })
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Services' }).click()
  await expect(page).toHaveURL(/\/services$/)
  await expect(page.locator('h1')).toContainText('Seven services')
  // A full reload would have wiped this value
  expect(await page.evaluate(() => window.__marker)).toBe('still here')
})

test('mobile menu opens, navigates, closes, and Escape returns focus', async ({ page }) => {
  test.skip(isDesktop(page), 'hamburger menu only')
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Open menu' })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await toggle.click()
  await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.locator('#mobile-menu')).toHaveCount(0)

  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
})

for (const path of PAGES) {
  test(`no sideways scrolling and no browser errors on ${path}`, async ({ page }) => {
    const problems = []
    page.on('pageerror', (error) => problems.push(`script error: ${error.message}`))
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console error: ${message.text()}`)
    })

    await page.goto(path)
    await page.waitForLoadState('networkidle')

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'page is wider than the screen').toBeLessThanOrEqual(0)
    // The 404 page's missing route is expected to log nothing, so the same rule applies
    expect(problems).toEqual([])
  })
}