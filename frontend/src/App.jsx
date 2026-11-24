// TEMPORARY test page for Step 4.1. It is replaced by the real router in Step 4.3.
import { useEffect, useState } from 'react'
import logoOnDark from './assets/logos/logo-on-dark.png'
import logoOnLight from './assets/logos/logo-on-light.png'

const swatches = [
  { name: 'Ink', hex: '#0A0A0A', className: 'bg-ink text-cream' },
  { name: 'Cream', hex: '#F4EFE4', className: 'bg-cream text-ink border border-ink/20' },
  { name: 'Gold', hex: '#C9A44C', className: 'bg-gold text-ink' },
  { name: 'Dark gold', hex: '#A8842F', className: 'bg-gold-dark text-cream' },
]

function useBackendHealth() {
  const [state, setState] = useState('checking')

  useEffect(() => {
    let cancelled = false
    fetch('/api/v1/health/')
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data) => !cancelled && setState(data.database === 'ok' ? 'ok' : 'error'))
      .catch(() => !cancelled && setState('error'))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}

export default function App() {
  const health = useBackendHealth()

  return (
    <>
      <section className="surface-dark bg-ink px-6 py-16 text-cream">
        <div className="mx-auto max-w-content">
          <img src={logoOnDark} alt="MANDIQ.MA Marketing Agency" className="h-40 w-auto" />
          <h1 className="mt-10 text-4xl sm:text-6xl">
            Strategy. Creativity. <em className="text-gold">Growth.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/80">
            Body text in Inter on a black background. Gold italic marks the emphasis word.
          </p>
          <a
            href="#colours"
            className="mt-8 inline-block border border-gold px-6 py-3 text-gold transition-colors hover:bg-gold hover:text-ink"
          >
            Focus test: press Tab to reach me
          </a>
        </div>
      </section>

      <section id="colours" className="px-6 py-16">
        <div className="mx-auto max-w-content">
          <img src={logoOnLight} alt="MANDIQ.MA Marketing Agency" className="h-40 w-auto" />
          <h2 className="mt-10 text-3xl sm:text-5xl">
            Premium, minimal, <em className="text-gold-dark">editorial.</em>
          </h2>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {swatches.map((swatch) => (
              <div key={swatch.name} className={`p-6 ${swatch.className}`}>
                <p className="font-semibold">{swatch.name}</p>
                <p className="text-sm">{swatch.hex}</p>
              </div>
            ))}
          </div>

          <p className="mt-10 border-t border-gold-dark pt-6">
            Backend connection (through the Vite proxy):{' '}
            <strong>
              {health === 'checking' && 'checking...'}
              {health === 'ok' && 'connected. Django and the database are working.'}
              {health === 'error' && 'NOT connected. Is the Django server running?'}
            </strong>
          </p>
        </div>
      </section>
    </>
  )
}