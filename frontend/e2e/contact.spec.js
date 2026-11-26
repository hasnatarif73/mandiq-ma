import { expect, test } from '@playwright/test'
import { deleteE2eMessages, messagesNamed, resetThrottle } from './helpers/backend'

// The tests share one database and one rate limit, so they run one after another per screen size
test.describe.configure({ mode: 'serial' })
test.setTimeout(60000)

test.beforeEach(() => resetThrottle())
test.afterAll(() => deleteE2eMessages('E2EC'))

async function fillForm(page, name) {
  await page.getByLabel('Name', { exact: true }).fill(name)
  await page.getByLabel('Email', { exact: true }).fill('e2e@example.com')
  await page.getByLabel('Message', { exact: true }).fill('This is an automated end-to-end test message.')
}

const send = (page) => page.getByRole('button', { name: 'Send message' }).click()

test('an empty form shows field errors and sends nothing', async ({ page }) => {
  let posted = false
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().includes('/api/v1/contact/')) posted = true
  })
  await page.goto('/contact')
  await send(page)
  await expect(page.getByText('Please enter your name.')).toBeVisible()
  await expect(page.getByText('Please enter your email address.')).toBeVisible()
  await expect(page.getByText('Please write at least 10 characters.')).toBeVisible()
  expect(posted).toBe(false)
})

test('a valid submission reaches the database with the right values', async ({ page }, testInfo) => {
  const name = `E2EC Real ${testInfo.project.name}`
  await page.goto('/contact')
  await fillForm(page, name)
  await page.getByLabel(/^Phone/).fill('+92 300 1234567')
  await page.getByLabel(/^Company/).fill('E2E Company')
  await send(page)

  await expect(page.getByRole('heading', { name: 'Message received' })).toBeVisible()
  await expect(page.getByRole('status')).toContainText('Thank you')

  const saved = messagesNamed(name)
  expect(saved).toHaveLength(1)
  expect(saved[0]).toMatchObject({
    email: 'e2e@example.com',
    phone: '+92 300 1234567',
    company: 'E2E Company',
    message: 'This is an automated end-to-end test message.',
    status: 'new',
  })
})

test('a bot that fills the hidden field sees success, but nothing is saved', async ({ page }, testInfo) => {
  const name = `E2EC Bot ${testInfo.project.name}`
  await page.goto('/contact')
  await fillForm(page, name)
  // People cannot reach this field. force:true skips the visibility checks, as a bot would.
  await page.locator('#contact-website').fill('http://spam.example', { force: true })
  await send(page)

  await expect(page.getByRole('heading', { name: 'Message received' })).toBeVisible()
  expect(messagesNamed(name)).toHaveLength(0)
})

test('the "Enquire about" link preselects the service in the form', async ({ page, request }) => {
  const services = await (await request.get('/api/v1/services/')).json()
  const target = services[1]
  await page.goto(`/contact?service=${target.id}`)
  await expect(page.getByLabel(/Service of interest/)).toHaveValue(String(target.id))
})

// The next three simulate server problems in the browser, so they use none of the 5-per-hour limit
test('a rate-limit reply shows the "too many attempts" message and keeps the text', async ({ page }) => {
  await page.route('**/api/v1/contact/', (route) =>
    route.fulfill({ status: 429, contentType: 'application/json', body: '{"detail":"Request was throttled."}' }),
  )
  await page.goto('/contact')
  await fillForm(page, 'E2E Throttled')
  await send(page)
  await expect(page.getByRole('alert')).toContainText('Too many attempts')
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('E2E Throttled')
})

test('a server validation error appears under the right field', async ({ page }) => {
  await page.route('**/api/v1/contact/', (route) =>
    route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: '{"email":["The server rejected this email."]}',
    }),
  )
  await page.goto('/contact')
  await fillForm(page, 'E2E Invalid')
  await send(page)
  await expect(page.getByText('The server rejected this email.')).toBeVisible()
  await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('aria-invalid', 'true')
})

test('an unreachable server shows a connection message and keeps the text', async ({ page }) => {
  await page.route('**/api/v1/contact/', (route) => route.abort('failed'))
  await page.goto('/contact')
  await fillForm(page, 'E2E Offline')
  await send(page)
  await expect(page.getByRole('alert')).toContainText('could not reach the server')
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue(
    'This is an automated end-to-end test message.',
  )
})