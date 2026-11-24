// TEMPORARY showcase for Step 4.2. Replaced by the real router in Step 4.3.
import { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Button, Card, Em, Heading, Logo, Reveal, Section, SectionHeading, Skeleton } from './components/ui'

function ButtonRow() {
  const [loading, setLoading] = useState(false)

  function fakeSubmit() {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }

  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <Button to="/">Primary (router link)</Button>
      <Button variant="outline" href="https://instagram.com/mandiq.ma">
        Outline (external)
      </Button>
      <Button variant="link" href="tel:+923715613798">
        Link style (tel:)
      </Button>
      <Button loading={loading} onClick={fakeSubmit}>
        {loading ? 'Sending...' : 'Click for loading state'}
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  )
}

function CardGrid() {
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      <Reveal>
        <Card interactive>
          <Heading as="h3" size="md">Marketing Strategy</Heading>
          <p className="mt-3">A clear plan for who to reach, what to say and how to measure it.</p>
        </Card>
      </Reveal>
      <Reveal delay={0.1}>
        <Card interactive>
          <Heading as="h3" size="md">Paid Advertising</Heading>
          <p className="mt-3">Ad campaigns with a defined objective, audience and budget.</p>
        </Card>
      </Reveal>
      <Reveal delay={0.2}>
        <Card aria-busy="true">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
        </Card>
      </Reveal>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Section tone="dark">
        <Logo className="h-32 w-auto" />
        <Heading as="h1" size="display" className="mt-10">
          Strategy. Creativity. <Em>Growth.</Em>
        </Heading>
        <p className="mt-6 max-w-xl text-lg text-cream/80">Dark surface: the logo, buttons and cards adapt.</p>
        <ButtonRow />
        <CardGrid />
      </Section>

      <Section tone="light">
        <Logo className="h-32 w-auto" />
        <SectionHeading
          className="mt-10"
          eyebrow="Our approach"
          title={<>Premium, minimal, <Em>editorial.</Em></>}
          description="Light surface: the eyebrow stays dark for contrast, and the gold appears only as a line and in the headline."
        />
        <ButtonRow />
        <CardGrid />
      </Section>

      <Section tone="dark">
        <SectionHeading
          align="center"
          eyebrow="Centered"
          title={<>Let's talk about your <Em>growth.</Em></>}
          description="A centered section heading, as used by the contact call-to-action."
        />
      </Section>
    </BrowserRouter>
  )
}