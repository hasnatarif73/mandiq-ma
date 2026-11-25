import ContactDetails from '../components/ContactDetails'
import ContactForm from '../components/ContactForm'
import PageHeader from '../components/sections/PageHeader'
import Seo from '../components/seo/Seo'
import { Em, Heading, Section } from '../components/ui'

export default function ContactPage() {
  return (
    <>
      <Seo
        title="Contact"
        description="Contact MANDIQ.MA, a marketing agency in Narowal, Pakistan. Call, message on WhatsApp, email or send us an enquiry."
      />

      <PageHeader
        eyebrow="Contact"
        title={
          <>
            Let&rsquo;s talk about your <Em>growth.</Em>
          </>
        }
        description="Tell us about your business and what you want to achieve. We will get back to you."
      />

      <Section tone="light">
        <div className="grid gap-16 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Heading as="h2" size="lg">
              Send us a message
            </Heading>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
          <div className="lg:col-span-2">
            <Heading as="h2" size="lg">
              Our details
            </Heading>
            <div className="mt-8">
              <ContactDetails />
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}