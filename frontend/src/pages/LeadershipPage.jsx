import ErrorNotice from '../components/ErrorNotice'
import ContactCta from '../components/sections/ContactCta'
import PageHeader from '../components/sections/PageHeader'
import Seo from '../components/seo/Seo'
import { Card, Em, Heading, Reveal, Section, Skeleton } from '../components/ui'
import { useTeam } from '../hooks/useContent'
import { mediaUrl } from '../utils/media'

function CredentialList({ title, items }) {
  if (items.length === 0) return null
  return (
    <div>
      <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">{title}</h3>
      <ul className="mt-5 divide-y divide-ink/15 border-y border-ink/15">
        {items.map((item) => (
          <li key={`${item.title}-${item.organisation}`} className="py-5">
            <p className="font-serif text-xl font-bold">{item.title}</p>
            <p className="mt-1 text-ink/80">{item.organisation}</p>
            {item.period_text && <p className="mt-1 text-sm text-ink/70">{item.period_text}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function MemberProfile({ member }) {
  const education = member.credentials.filter((c) => c.kind === 'education')
  const experience = member.credentials.filter((c) => c.kind === 'experience')

  return (
    <article className="grid gap-12 lg:grid-cols-3 lg:gap-16">
      <div>
        {member.photo ? (
          <img
            src={mediaUrl(member.photo)}
            alt={member.photo_alt}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
          />
        ) : (
          // Clearly labelled placeholder until an approved photo exists
          <div className="flex aspect-[4/5] w-full items-center justify-center border border-dashed border-ink/30 text-xs uppercase tracking-[0.2em] text-ink/60">
            Photo to be added
          </div>
        )}
      </div>

      <div className="space-y-12 lg:col-span-2">
        <div>
          <Heading as="h2" size="xl">
            {member.name}
          </Heading>
          <p className="mt-3 text-lg font-semibold text-ink/80">{member.role}</p>
          {member.bio && <p className="mt-6 text-lg leading-relaxed text-ink/80">{member.bio}</p>}
        </div>
        <div className="grid gap-12 md:grid-cols-2">
          <CredentialList title="Education" items={education} />
          <CredentialList title="Experience" items={experience} />
        </div>
      </div>
    </article>
  )
}

export default function LeadershipPage() {
  const { data, isPending, isError, error, refetch } = useTeam()

  return (
    <>
      <Seo
        title="Leadership"
        description="Meet M. Abdullah Ejazi, CEO of MANDIQ.MA, a marketing agency in Narowal, Pakistan."
      />

      <PageHeader
        eyebrow="Leadership"
        title={
          <>
            The person <Em>behind the agency.</Em>
          </>
        }
        description="MANDIQ.MA is led by its CEO, who combines a marketing education with hands-on professional experience."
      />

      <Section tone="light">
        <div aria-busy={isPending}>
          {isError && <ErrorNotice error={error} onRetry={refetch} />}

          {isPending && (
            <Card className="grid gap-8 lg:grid-cols-3">
              <Skeleton className="aspect-[4/5] w-full" />
              <div className="space-y-4 lg:col-span-2">
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-24 w-full" />
              </div>
            </Card>
          )}

          {data && data.length === 0 && <p className="text-lg">Our leadership profile will appear here soon.</p>}

          {data && data.length > 0 && (
            <div className="space-y-20">
              {data.map((member) => (
                <Reveal key={member.id}>
                  <MemberProfile member={member} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </Section>

      <ContactCta />
    </>
  )
}