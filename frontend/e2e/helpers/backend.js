/* global process */
// Lets Playwright tests talk to Django's database and rate limiter by running
// manage.py through the project's virtual environment. Development use only.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const BACKEND = path.join(ROOT, 'backend')
const PYTHON =
  process.platform === 'win32'
    ? path.join(BACKEND, '.venv', 'Scripts', 'python.exe')
    : path.join(BACKEND, '.venv', 'bin', 'python')

function django(code) {
  if (!existsSync(PYTHON)) throw new Error(`Python not found at ${PYTHON}. Is backend/.venv created?`)
  return execFileSync(PYTHON, ['manage.py', 'shell', '-c', code], {
    cwd: BACKEND,
    encoding: 'utf8',
  }).trim()
}

/** The admin address from the root .env, e.g. "/admin/" (it is not necessarily the default). */
export function adminPath() {
  const file = path.join(ROOT, '.env')
  let value = 'admin/'
  if (existsSync(file)) {
    const line = readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .find((l) => l.startsWith('DJANGO_ADMIN_URL='))
    if (line) value = line.split('=')[1].trim().replace(/^["']|["']$/g, '')
  }
  return `/${value.replace(/^\//, '')}`
}

/** Clears the contact form's 5-per-hour counter. */
export function resetThrottle() {
  django("from django.core.cache import caches; caches['throttle'].clear()")
}

/** Saved contact messages whose name starts with the prefix, as plain objects. */
export function messagesNamed(prefix) {
  const out = django(
    'import json; from apps.contact.models import ContactMessage as M; ' +
      `print(json.dumps(list(M.objects.filter(name__startswith=${JSON.stringify(prefix)})` +
      ".values('name','email','phone','company','message','status','ip_address','service_of_interest__title'))))",
  )
  return JSON.parse(out.split('\n').pop())
}

/** Creates a message directly, for tests that only need one to exist. */
export function createMessage(name) {
  django(
    'from apps.contact.models import ContactMessage as M; ' +
      `M.objects.create(name=${JSON.stringify(name)}, email='e2e@example.com', message='Created by an automated test.')`,
  )
}

/** Deletes every test message. Only names starting with "E2E" are touched. */
/** Deletes test messages whose name starts with the given prefix, and nothing else. */
export function deleteE2eMessages(prefix) {
  if (!prefix || !prefix.startsWith('E2E')) throw new Error('Refusing to delete: prefix must start with E2E')
  django(
    'from apps.contact.models import ContactMessage as M; ' +
      `M.objects.filter(name__startswith=${JSON.stringify(prefix)}).delete()`,
  )
}