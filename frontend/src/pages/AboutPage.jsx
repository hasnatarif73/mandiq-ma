import { Link } from 'react-router-dom'
import ApproachSteps from '../components/sections/ApproachSteps'
import ContactCta from '../components/sections/ContactCta'
import PageHeader from '../components/sections/PageHeader'
import Seo from '../components/seo/Seo'
import { Button, Card, Em, Heading, Reveal, Section, SectionHeading } from '../components/ui'
import ErrorNotice from '../components/ErrorNotice'
import ProjectCard from '../components/ProjectCard'
import { usePortfolio, useSiteSettings } from '../hooks/useContent'
import { useSettings } from '../hooks/useSettings'

export default function AboutPage() {
  const settings = useSettings()
  // The API returns null for any text the client has not yet approved.
  const { data: live } = useSiteSettings()
  const aboutText = live?.about_text
  const mission = live?.mission_text
  const vision = live?.vision_text
  const { data: work, isPending, isError, error, refetch } = usePortfolio()

  return (
    <>
      <Seo
        title="About us"
        description="MANDIQ.MA is a marketing agency based in Narowal, Pakistan, combining strategy and creative work so that every post, campaign and page serves a goal."
      />

      <PageHeader
        eyebrow="About us"
        title={
          <>
            Marketing with a clear <Em>purpose.</Em>
          </>
        }
        description={settings.short_intro}
      />

      {/* Philosophy: shown only once the client has approved the About text */}
      {aboutText && (
        <Section tone="light">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Our philosophy"
                title={
                  <>
                    Strategy and creative, <Em>together.</Em>
                  </>
                }
              />
            </div>
            <Reveal>
              <p className="text-lg leading-relaxed text-ink/80 sm:text-xl">{aboutText}</p>
            </Reveal>
          </div>
        </Section>
      )}

      <Section tone="dark">
        <SectionHeading
          eyebrow="Our approach"
          title={
            <>
              Six steps, one <Em>method.</Em>
            </>
          }
          description="Every engagement follows the same six steps."
        />
        <div className="mt-14">
          <ApproachSteps />
        </div>
      </Section>

      {/* Mission and vision: shown only once approved */}
      {(mission || vision) && (
        <Section tone="light">
          <div className="grid gap-6 md:grid-cols-2">
            {mission && (
              <Reveal className="h-full">
                <Card className="h-full">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">Our mission</p>
                  <p className="mt-5 font-serif text-2xl font-bold leading-snug">{mission}</p>
                </Card>
              </Reveal>
            )}
            {vision && (
              <Reveal className="h-full" delay={0.1}>
                <Card className="h-full">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">Our vision</p>
                  <p className="mt-5 font-serif text-2xl font-bold leading-snug">{vision}</p>
                </Card>
              </Reveal>
            )}
          </div>
        </Section>
      )}

      <Section tone="dark">
        <SectionHeading
          eyebrow="Company experience"
          title={
            <>
              A young agency with <Em>hands-on</Em> experience.
            </>
          }
          description="Our experience is practical work for real businesses, including our own brand."
        />

        <div className="mt-14" aria-busy={isPending}>
          {isError && <ErrorNotice error={error} onRetry={refetch} />}
          {work && (
            <ul className="grid gap-6 md:grid-cols-2">
              {work.results.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-12">
          <Button to="/work" variant="outline">
            See our work in detail
          </Button>
        </div>
      </Section>

      <Section tone="light">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Leadership"
            title={
              <>
                Led by <Em>M. Abdullah Ejazi.</Em>
              </>
            }
            description="Read about our CEO's education and professional experience."
          />
          <Button to="/leadership">Meet our leadership</Button>
        </div>
      </Section>

      <ContactCta />
    </>
  )
}