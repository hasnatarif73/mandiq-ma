/* global process */
import { expect, test } from '@playwright/test'

test.skip(!process.env.E2E_BASE_URL, 'needs the Docker stack (set E2E_BASE_URL)')
test.skip(({ viewport }) => viewport.width !== 1280, 'headers are the same at every size')

test('the site sends a Content-Security-Policy and safe headers, and hides the Nginx version', async ({ request }) => {
  const response = await request.get('/')
  const headers = response.headers()
  expect(headers['content-security-policy']).toContain("script-src 'self'")
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['referrer-policy']).toBe('same-origin')
  expect(headers.server).toBe('nginx') // no version number
})

test('API and static responses keep the safe headers too', async ({ request }) => {
  const health = await request.get('/api/v1/health/')
  expect(health.headers()['x-content-type-options']).toBe('nosniff')
  expect(health.headers()['x-frame-options']).toBe('DENY')
})

test('the API documentation is refused to the public', async ({ request }) => {
  expect((await request.get('/api/docs/')).status()).toBe(403)
})

test('an unknown API address is a JSON/plain 404, never the website HTML', async ({ request }) => {
  const response = await request.get('/api/v1/nothing/')
  expect(response.status()).toBe(404)
  expect(await response.text()).not.toContain('<div id="root">')
})

test('the real pages are not blocked by the policy (no CSP violations)', async ({ page }) => {
  const violations = []
  page.on('console', (message) => {
    if (/content security policy|refused to/i.test(message.text())) violations.push(message.text())
  })
  for (const path of ['/', '/services', '/work', '/contact', '/privacy-policy']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
  }
  expect(violations).toEqual([])
})