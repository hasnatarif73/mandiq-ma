/* global process, console */
// Checks that the running backend returns what the frontend expects.
// Usage: npm run check:api              (through the Vite proxy, like the browser)
//        $env:BASE_URL="http://127.0.0.1:8000"; npm run check:api   (straight to Django)

const BASE = (process.env.BASE_URL || 'http://localhost:5173').replace(/\/$/, '')
const API = `${BASE}/api/v1`

let passed = 0
let failed = 0

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1
    console.log(`  PASS  ${name}`)
  } else {
    failed += 1
    console.log(`  FAIL  ${name}${detail ? `  ->  ${detail}` : ''}`)
  }
}

async function request(path, { method = 'GET', json } = {}) {
  const headers = { Accept: 'application/json' }
  if (json !== undefined) headers['Content-Type'] = 'application/json'
  const response = await fetch(`${API}${path}`, {
    method,
    headers,
    body: json === undefined ? undefined : JSON.stringify(json),
  })
  const text = await response.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    body = text
  }
  return { status: response.status, body }
}

const missing = (object, keys) => keys.filter((key) => !(key in object))
const isList = (value) => Array.isArray(value)

async function main() {
  console.log(`Checking ${API}\n`)

  console.log('Health')
  const health = await request('/health/')
  check('returns 200 with database ok', health.status === 200 && health.body.database === 'ok')

  console.log('\nSite settings')
  const settings = await request('/site-settings/')
  const settingsKeys = [
    'company_name', 'tagline', 'short_intro', 'phone', 'whatsapp_number', 'email', 'address',
    'maps_url', 'business_hours', 'instagram_url', 'linkedin_url', 'tiktok_url', 'facebook_url',
    'about_text', 'mission_text', 'vision_text',
  ]
  check('has every field the frontend reads', missing(settings.body, settingsKeys).length === 0, missing(settings.body, settingsKeys).join(', '))
  check('WhatsApp number is digits only', /^\d{10,15}$/.test(settings.body.whatsapp_number))
  check('Instagram and TikTok are different links', settings.body.instagram_url !== settings.body.tiktok_url)
  check(
    'draft texts are null or text (never undefined)',
    ['about_text', 'mission_text', 'vision_text'].every((k) => settings.body[k] === null || typeof settings.body[k] === 'string'),
  )

  console.log('\nServices')
  const services = await request('/services/')
  check('is a plain list', services.status === 200 && isList(services.body))
  const serviceKeys = ['id', 'title', 'slug', 'short_description', 'description', 'icon_name', 'benefits']
  check('every service has the fields the frontend reads', services.body.every((s) => missing(s, serviceKeys).length === 0))
  check('benefits are plain strings', services.body.every((s) => isList(s.benefits) && s.benefits.every((b) => typeof b === 'string')))
  check('contains the 7 services from the PDF', services.body.length === 7, `found ${services.body.length}`)

  console.log('\nPortfolio')
  const portfolio = await request('/portfolio/')
  check('is paginated (count, next, previous, results)', missing(portfolio.body, ['count', 'next', 'previous', 'results']).length === 0)
  const projectKeys = [
    'id', 'title', 'slug', 'category', 'status', 'status_display', 'client_label', 'client_name',
    'period_text', 'summary', 'details', 'cover_image', 'cover_image_alt',
  ]
  check('every project has the fields the frontend reads', portfolio.body.results.every((p) => missing(p, projectKeys).length === 0))
  const filtered = await request('/portfolio/?status=ongoing')
  check('the status filter only returns ongoing work', filtered.body.results.every((p) => p.status === 'ongoing'))
  const withImage = portfolio.body.results.find((p) => p.cover_image)
  if (withImage) {
    const image = await fetch(withImage.cover_image.startsWith('http') ? withImage.cover_image : `${BASE}${withImage.cover_image}`)
    check('uploaded cover images actually load', image.ok, `status ${image.status} for ${withImage.cover_image}`)
  } else {
    console.log('  SKIP  cover image loading (no project has an image yet)')
  }

  console.log('\nTeam')
  const team = await request('/team/')
  check('is a plain list', team.status === 200 && isList(team.body))
  const memberKeys = ['id', 'name', 'role', 'bio', 'photo', 'photo_alt', 'credentials']
  check('every member has the fields the frontend reads', team.body.every((m) => missing(m, memberKeys).length === 0))
  check(
    'credential kinds are education or experience',
    team.body.every((m) => m.credentials.every((c) => ['education', 'experience'].includes(c.kind))),
  )

  console.log('\nLegal pages')
  for (const slug of ['privacy-policy', 'terms']) {
    const page = await request(`/legal/${slug}/`)
    check(`${slug} has the fields the frontend reads`, page.status === 200 && missing(page.body, ['slug', 'title', 'body', 'is_draft', 'updated_at']).length === 0)
  }
  const unknown = await request('/legal/does-not-exist/')
  check('an unknown legal page returns 404 as JSON', unknown.status === 404 && typeof unknown.body === 'object')

  console.log('\nContact form (uses 2 of your 5 hourly submissions)')
  const honeypot = await request('/contact/', {
    method: 'POST',
    json: {
      name: 'Integration Check',
      email: 'check@example.com',
      message: 'Automated honeypot check, nothing is saved.',
      website: 'http://spam.example',
    },
  })
  check('a honeypot submission gets the normal 201 reply', honeypot.status === 201 && typeof honeypot.body.detail === 'string', `status ${honeypot.status}`)
  check('the reply contains only "detail"', JSON.stringify(Object.keys(honeypot.body)) === '["detail"]')

  const invalid = await request('/contact/', { method: 'POST', json: { name: 'A', email: 'nope', message: 'short' } })
  check('invalid input returns 400', invalid.status === 400, `status ${invalid.status}`)
  check(
    'errors are keyed by field name, as the form expects',
    ['name', 'email', 'message'].every((field) => isList(invalid.body[field])),
  )

  const wrongMethod = await request('/contact/')
  check('GET on the contact endpoint is refused (405)', wrongMethod.status === 405)

  console.log(`\n${passed} passed, ${failed} failed`)
  if (failed > 0) process.exit(1)
}

main().catch((error) => {
  console.error(`\nCould not complete the check: ${error.cause?.code || error.message}`)
  console.error('Is Django running (python manage.py runserver) and, for the default address, is "npm run dev" running too?')
  process.exit(1)
})