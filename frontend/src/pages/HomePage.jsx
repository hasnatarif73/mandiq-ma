import Seo from '../components/seo/Seo'
import AgencyIntro from '../components/sections/AgencyIntro'
import ApproachSteps from '../components/sections/ApproachSteps'
import ContactCta from '../components/sections/ContactCta'
import Hero from '../components/sections/Hero'
import ServicesOverview from '../components/sections/ServicesOverview'
import WhyChoose from '../components/sections/WhyChoose'
import WorkPreview from '../components/sections/WorkPreview'
import { Em, Section, SectionHeading } from '../components/ui'

export default function HomePage() {
  return (
    <>
      {/* No title: the home page uses the default "MANDIQ.MA | Marketing Agency in Narowal" */}
      <Seo />
      <Hero />
      <AgencyIntro />
      <ServicesOverview />
      <Section tone="light">
        <SectionHeading
          eyebrow="Our approach"
          title={
            <>
              Our approach follows six <Em>steps.</Em>
            </>
          }
          description="Market. Amplify. Narrate. Design. Ignite. Quantify."
        />
        <div className="mt-14">
          <ApproachSteps />
        </div>
      </Section>
      <WorkPreview />
      <WhyChoose />
      <ContactCta />
    </>
  )
}