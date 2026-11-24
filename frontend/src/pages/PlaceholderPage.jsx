import { SectionHeading, Section } from '../components/ui'
import Seo from '../components/seo/Seo'

// TEMPORARY. Each page is replaced by its real version in Steps 4.4 to 4.7.
export default function PlaceholderPage({ title, step, children }) {
  return (
    <>
      <Seo title={title} noindex />
      <Section>
        <SectionHeading as="h1" eyebrow="Under construction" title={title} description={`This page is built in Step ${step}.`} />
        {children}
      </Section>
    </>
  )
}