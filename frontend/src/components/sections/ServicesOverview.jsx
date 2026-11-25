import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useServices } from '../../hooks/useContent'
import ErrorNotice from '../ErrorNotice'
import ServiceIcon from '../ServiceIcon'
import { Card, Em, Heading, Reveal, Section, SectionHeading, Skeleton } from '../ui'

function ServiceCardSkeleton() {
  return (
    <Card>
      <Skeleton className="h-7 w-7" />
      <Skeleton className="mt-6 h-6 w-3/4" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-5/6" />
    </Card>
  )
}

export default function ServicesOverview() {
  const { data, isPending, isError, error, refetch } = useServices()

  return (
    <Section tone="dark" id="services-overview">
      <SectionHeading
        eyebrow="What we do"
        title={
          <>
            Seven services, one <Em>agency.</Em>
          </>
        }
        description="From social media and strategy to advertising, websites and business listings."
      />

      <div className="mt-14" aria-busy={isPending}>
        {isError && <ErrorNotice error={error} onRetry={refetch} />}

        {isPending && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <ServiceCardSkeleton key={i} />
            ))}
          </div>
        )}

        {data && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.map((service, index) => (
              <li key={service.id}>
                <Reveal className="h-full" delay={(index % 4) * 0.08}>
                  <Card as={Link} to={`/services#${service.slug}`} interactive className="block h-full">
                    <span className="text-gold">
                      <ServiceIcon name={service.icon_name} />
                    </span>
                    <Heading as="h3" size="md" className="mt-6">
                      {service.title}
                    </Heading>
                    <p className="mt-3 text-sm leading-relaxed text-cream/75">{service.short_description}</p>
                  </Card>
                </Reveal>
              </li>
            ))}
            {/* The eighth cell keeps the grid even and leads to the full page */}
            <li>
              <Reveal className="h-full" delay={0.24}>
                <Card
                  as={Link}
                  to="/services"
                  interactive
                  className="flex h-full flex-col justify-between border-gold"
                >
                  <Heading as="h3" size="md">
                    See all services
                  </Heading>
                  <ArrowRight aria-hidden="true" className="mt-8 h-6 w-6 text-gold" />
                </Card>
              </Reveal>
            </li>
          </ul>
        )}
      </div>
    </Section>
  )
}