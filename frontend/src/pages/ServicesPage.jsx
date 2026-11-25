import { Check } from 'lucide-react'
import ContactCta from '../components/sections/ContactCta'
import PageHeader from '../components/sections/PageHeader'
import Seo from '../components/seo/Seo'
import ErrorNotice from '../components/ErrorNotice'
import ServiceIcon from '../components/ServiceIcon'
import { Button, Card, Em, Heading, Reveal, Section, Skeleton } from '../components/ui'
import { useServices } from '../hooks/useContent'
import { useScrollToHash } from '../hooks/useScrollToHash'

function ServiceSkeleton() {
  return (
    <Card>
      <Skeleton className="h-8 w-8" />
      <Skeleton className="mt-6 h-8 w-1/2" />
      <Skeleton className="mt-6 h-4 w-full" />
      <Skeleton className="mt-3 h-4 w-5/6" />
    </Card>
  )
}

export default function ServicesPage() {
  const { data, isPending, isError, error, refetch } = useServices()
  useScrollToHash(Boolean(data))

  return (
    <>
      <Seo
        title="Services"
        description="Social media management, marketing strategy, paid advertising, website design and development, Google Business Profile, WhatsApp Business Catalogue and LinkedIn presence from MANDIQ.MA in Narowal."
      />

      <PageHeader
        eyebrow="Services"
        title={
          <>
            Seven services, one <Em>agency.</Em>
          </>
        }
        description="From social media and strategy to advertising, websites and business listings."
      />

      <Section tone="light">
        <div aria-busy={isPending}>
          {isError && <ErrorNotice error={error} onRetry={refetch} />}

          {isPending && (
            <div className="space-y-8">
              {[0, 1, 2].map((i) => (
                <ServiceSkeleton key={i} />
              ))}
            </div>
          )}

          {data && data.length === 0 && <p>Our services will be listed here soon.</p>}

          {data && data.length > 0 && (
            <ul className="space-y-8">
              {data.map((service) => (
                <li key={service.id}>
                  <Reveal>
                    <Card as="article" id={service.slug} className="grid gap-8 lg:grid-cols-5 lg:gap-12">
                      <div className="lg:col-span-3">
                        <span className="text-gold-dark">
                          <ServiceIcon name={service.icon_name} className="h-9 w-9" />
                        </span>
                        <Heading as="h2" size="lg" className="mt-6">
                          {service.title}
                        </Heading>
                        <p className="mt-4 text-lg leading-relaxed text-ink/80">{service.description}</p>
                        <Button
                          to={`/contact?service=${service.id}`}
                          variant="link"
                          className="mt-8"
                        >
                          Enquire about {service.title}
                        </Button>
                      </div>

                      {service.benefits.length > 0 && (
                        <div className="lg:col-span-2">
                          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">
                            What it covers
                          </h3>
                          <ul className="mt-5 space-y-3">
                            {service.benefits.map((benefit) => (
                              <li key={benefit} className="flex gap-3 text-ink/85">
                                <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-gold-dark" />
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </Card>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <ContactCta />
    </>
  )
}