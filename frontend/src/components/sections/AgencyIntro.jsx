import { Button, Em, Eyebrow, Heading, Reveal, Section } from '../ui'
import { useSettings } from '../../hooks/useSettings'

export default function AgencyIntro() {
  const settings = useSettings()

  return (
    <Section tone="light">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <Eyebrow className="mb-5">The agency</Eyebrow>
          <Heading size="xl">
            A marketing agency in <Em>Narowal.</Em>
          </Heading>
        </div>
        <Reveal>
          <p className="text-lg leading-relaxed text-ink/80 sm:text-xl">{settings.short_intro}</p>
          <Button to="/about" variant="link" className="mt-8">
            More about MANDIQ.MA
          </Button>
        </Reveal>
      </div>
    </Section>
  )
}