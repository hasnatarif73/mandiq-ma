import { useSettings } from '../../hooks/useSettings'
import { Button, Em, Section, SectionHeading } from '../ui'

export default function ContactCta() {
  const settings = useSettings()

  return (
    <Section tone="dark" className="border-b border-cream/10">
      <SectionHeading
        align="center"
        eyebrow="Get in touch"
        title={
          <>
            Let&rsquo;s talk about your <Em>growth.</Em>
          </>
        }
        description="Tell us about your business and what you want to achieve."
      />
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Button to="/contact" size="lg">
          Contact us
        </Button>
        <Button href={`https://wa.me/${settings.whatsapp_number}`} variant="outline" size="lg">
          Chat on WhatsApp
        </Button>
      </div>
      <p className="mt-8 text-center text-sm text-cream/70">
        {settings.phone} &middot; {settings.business_hours}
      </p>
    </Section>
  )
}