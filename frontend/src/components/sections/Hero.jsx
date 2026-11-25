import { Button, Em, Heading, Section } from '../ui'
import { useSettings } from '../../hooks/useSettings'

export default function Hero() {
  const settings = useSettings()

  return (
    <Section tone="dark" className="py-24 sm:py-32 lg:py-40">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{settings.tagline}</p>
      <Heading as="h1" size="display" className="mt-8 max-w-4xl">
        Marketing with a clear <Em>purpose.</Em>
      </Heading>
      <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cream/80 sm:text-xl">{settings.short_intro}</p>
      <div className="mt-12 flex flex-wrap gap-4">
        <Button to="/services" size="lg">
          Explore our services
        </Button>
        <Button to="/contact" variant="outline" size="lg">
          Start a conversation
        </Button>
      </div>
    </Section>
  )
}