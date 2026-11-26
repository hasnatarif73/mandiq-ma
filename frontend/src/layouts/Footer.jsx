import { Link } from 'react-router-dom'
import { Button, Container, Logo } from '../components/ui'
import { SurfaceContext } from '../context/SurfaceContext'
import { useSiteSettings } from '../hooks/useContent'
import { FALLBACK_SETTINGS, LEGAL_LINKS, NAV_LINKS } from '../utils/constants'
const CURRENT_YEAR = new Date().getFullYear()

const columnTitle = 'font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold'
const footerLink = 'text-cream/80 transition-colors hover:text-gold'

export default function Footer() {
  const { data } = useSiteSettings()
  const s = data ?? FALLBACK_SETTINGS // fallback keeps contact details visible if the API is down

  const social = [
    ['Instagram', s.instagram_url],
    ['LinkedIn', s.linkedin_url],
    ['TikTok', s.tiktok_url],
    ['Facebook', s.facebook_url],
  ]

  return (
    <SurfaceContext.Provider value="dark">
      <footer className="surface-dark bg-ink text-cream">
        <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo className="h-24 w-auto" />
            <p className="mt-6 font-serif text-lg font-bold">{s.tagline}</p>
            <p className="mt-3 text-sm leading-relaxed text-cream/70">{s.short_intro}</p>
          </div>

          <nav aria-label="Footer">
            <h2 className={columnTitle}>Explore</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/contact" className={footerLink}>
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className={columnTitle}>Contact</h2>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className={footerLink}>
                  {s.phone}
                </a>
              </li>
              <li>
                <a href={`https://wa.me/${s.whatsapp_number}`} target="_blank" rel="noopener noreferrer" className={footerLink}>
                  Chat on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${s.email}`} className={footerLink}>
                  {s.email}
                </a>
              </li>
              <li>
                <address className="not-italic text-cream/70">{s.address}</address>
              </li>
              <li>
                <Button variant="link" href={s.maps_url} className="text-sm">
                  View on Google Maps
                </Button>
              </li>
              <li className="text-cream/70">{s.business_hours}</li>
            </ul>
          </div>

          <div>
            <h2 className={columnTitle}>Follow us</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {social.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={footerLink}>
                    {name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>

        <div className="border-t border-cream/10">
          <Container className="flex flex-col gap-3 py-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {CURRENT_YEAR} {s.company_name}. All rights reserved.</p>
            <ul className="flex gap-6">
              {LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition-colors hover:text-gold">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </div>
      </footer>
    </SurfaceContext.Provider>
  )
}