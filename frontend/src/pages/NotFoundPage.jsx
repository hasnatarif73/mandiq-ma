import { Button, Em, Heading, Section } from '../components/ui'
import Seo from '../components/seo/Seo'

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" noindex />
      <Section>
        <p className="font-serif text-7xl font-bold text-gold-dark sm:text-9xl" aria-hidden="true">
          404
        </p>
        <Heading as="h1" size="xl" className="mt-6">
          This page <Em>doesn&rsquo;t exist.</Em>
        </Heading>
        <p className="mt-6 max-w-xl text-lg text-ink/75">
          The address may be mistyped, or the page may have moved. Let&rsquo;s get you back on track.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button to="/">Back to home</Button>
          <Button to="/contact" variant="outline">
            Contact us
          </Button>
        </div>
      </Section>
    </>
  )
}