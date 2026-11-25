import { Section, SectionHeading } from '../ui'

/** The dark opening band of every inner page: eyebrow, the page's single h1, and an intro. */
export default function PageHeader({ eyebrow, title, description }) {
  return (
    <Section tone="dark" className="py-20 sm:py-28 lg:py-32">
      <SectionHeading as="h1" size="display" eyebrow={eyebrow} title={title} description={description} />
    </Section>
  )
}