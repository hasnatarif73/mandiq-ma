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

// E2E_DOCKER=1 runs the database commands inside the Docker backend container,
// so the tests see the Docker database instead of your local development one.
function django(code) {
  if (process.env.E2E_DOCKER) {
    return execFileSync(
      'docker',
      ['compose', '--env-file', '.env.docker', 'exec', '-T', 'backend', 'python', 'manage.py', 'shell', '-c', code],
      { cwd: ROOT, encoding: 'utf8' },
    ).trim()
  }
  if (!existsSync(PYTHON)) throw new Error(`Python not found at ${PYTHON}. Is backend/.venv created?`)
  return execFileSync(PYTHON, ['manage.py', 'shell', '-c', code], {
    cwd: BACKEND,
    encoding: 'utf8',
  }).trim()
}

/** The admin address from the matching env file, e.g. "/admin/". */
export function adminPath() {
  const file = path.join(ROOT, process.env.E2E_DOCKER ? '.env.docker' : '.env')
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

/** Deletes test messages whose name starts with the given prefix, and nothing else. */
export function deleteE2eMessages(prefix) {
  if (!prefix || !prefix.startsWith('E2E')) throw new Error('Refusing to delete: prefix must start with E2E')
  django(
    'from apps.contact.models import ContactMessage as M; ' +
      `M.objects.filter(name__startswith=${JSON.stringify(prefix)}).delete()`,
  )
}