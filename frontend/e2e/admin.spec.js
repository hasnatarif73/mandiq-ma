/* global process */
import { expect, test } from '@playwright/test'
import { adminPath, createMessage, deleteE2eMessages } from './helpers/backend'

// The admin has one layout, so it is tested at one screen size
test.beforeEach(({ page }) => test.skip(page.viewportSize().width < 1024, 'admin is checked on desktop only'))
test.afterAll(() => deleteE2eMessages('E2EA'))

// The admin is served by Django itself, not by the Vite dev server
// Docker stack: the admin is behind Nginx on the same address as the site.
// Dev servers: the admin is served by Django directly, not by Vite.
const ADMIN = `${process.env.E2E_BASE_URL || 'http://127.0.0.1:8000'}${adminPath()}`
const USER = process.env.E2E_ADMIN_USER
const PASSWORD = process.env.E2E_ADMIN_PASSWORD
const needsAccount = () => test.skip(!USER || !PASSWORD, 'set E2E_ADMIN_USER and E2E_ADMIN_PASSWORD to run this test')

async function logIn(page) {
  await page.goto(ADMIN)
  await page.locator('#id_username').fill(USER)
  await page.locator('#id_password').fill(PASSWORD)
  await page.locator('input[type="submit"]').click()
}

test('an anonymous visitor is sent to the login page', async ({ page }) => {
  await page.goto(`${ADMIN}contact/contactmessage/`)
  await expect(page).toHaveURL(/login/)
  await expect(page.locator('body')).not.toContainText('Contact messages')
})

test('a wrong password is refused', async ({ page }) => {
  await page.goto(ADMIN)
  await page.locator('#id_username').fill('nobody')
  await page.locator('#id_password').fill('definitely-wrong-password')
  await page.locator('input[type="submit"]').click()
  await expect(page.locator('.errornote')).toBeVisible()
  await expect(page).toHaveURL(/login/)
})

test('a staff login reaches the MANDIQ.MA administration', async ({ page }) => {
  needsAccount()
  await logIn(page)
  await expect(page.getByRole('heading', { name: 'Website content' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Contact messages' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Services' }).first()).toBeVisible()
})

test('contact messages are listed, read-only, and cannot be added by hand', async ({ page }) => {
  needsAccount()
  createMessage('E2EA Admin Check')
  await logIn(page)
  await page.goto(`${ADMIN}contact/contactmessage/`)
  await expect(page.getByRole('link', { name: 'E2EA Admin Check' })).toBeVisible()
  await expect(page.getByRole('link', { name: /add contact message/i })).toHaveCount(0)

  await page.getByRole('link', { name: 'E2EA Admin Check' }).click()
  await expect(page.locator('#id_status')).toBeEditable()
  await expect(page.locator('#id_name')).toHaveCount(0) // shown as plain text, not an input
})

test('logging out ends the session', async ({ page }) => {
  needsAccount()
  await logIn(page)
  await page.getByRole('button', { name: /log out/i }).click()
  await page.goto(ADMIN)
  await expect(page).toHaveURL(/login/)
})