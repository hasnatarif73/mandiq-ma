import { Card, Em, Heading, Reveal, Section, SectionHeading } from '../ui'

// Every point restates a fact from the client's information pack.
// No statistics, awards, guarantees or results.
const REASONS = [
  {
    title: 'Strategy and creative under one roof',
    text: 'Strategy, content, advertising and design are all services we offer, so the plan and the creative work come from the same agency.',
  },
  {
    title: 'Hands-on, from idea to post',
    text: 'For our restaurant partner in Narowal, we produce reels end to end: idea, script, shoot, edit and post.',
  },
  {
    title: 'Based in Narowal',
    text: 'Our office is in Narowal, and our work includes local restaurants and businesses.',
  },
]

export default function WhyChoose() {
  return (
    <Section tone="light">
      <SectionHeading
        eyebrow="Why MANDIQ.MA"
        title={
          <>
            Why businesses <Em>work with us.</Em>
          </>
        }
      />
      <ul className="mt-14 grid gap-6 md:grid-cols-3">
        {REASONS.map((reason, index) => (
          <li key={reason.title}>
            <Reveal className="h-full" delay={index * 0.1}>
              <Card className="h-full">
                <Heading as="h3" size="md">
                  {reason.title}
                </Heading>
                <p className="mt-4 leading-relaxed text-ink/75">{reason.text}</p>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}