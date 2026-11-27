
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'

const link =
  'underline decoration-gold-dark decoration-2 underline-offset-4 hover:decoration-4'

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-4">
      <Icon
        aria-hidden="true"
        className="mt-1 h-5 w-5 shrink-0 text-gold-dark"
      />

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">
          {label}
        </p>

        <div className="mt-1 text-ink/85">
          {children}
        </div>
      </div>
    </div>
  )
}

export default function ContactDetails() {
  const s = useSettings()

  const social = [
    ['Instagram', s.instagram_url],
    ['LinkedIn', s.linkedin_url],
    ['TikTok', s.tiktok_url],
    ['Facebook', s.facebook_url],
  ]

  return (
    <div className="space-y-8">
      <Row icon={Phone} label="Phone">
        <a
          href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}
          className={link}
        >
          {s.phone}
        </a>
      </Row>

      <Row icon={MessageCircle} label="WhatsApp">
        <a
          href={`https://wa.me/${s.whatsapp_number}`}
          target="_blank"
          rel="noopener noreferrer"
          className={link}
        >
          Chat on WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Row>

      <Row icon={Mail} label="Email">
        <a href={`mailto:${s.email}`} className={link}>
          {s.email}
        </a>
      </Row>

      <Row icon={MapPin} label="Office">
        <address className="not-italic">
          {s.address}
        </address>

        <a
          href={s.maps_url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${link} mt-2 inline-block`}
        >
          View on Google Maps
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Row>

      <Row icon={Clock} label="Business hours">
        {s.business_hours}
      </Row>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">
          Follow us
        </p>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {social.map(([name, url]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              {name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
