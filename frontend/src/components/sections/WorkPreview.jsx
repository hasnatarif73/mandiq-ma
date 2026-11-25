import { usePortfolio } from '../../hooks/useContent'
import ErrorNotice from '../ErrorNotice'
import ProjectCard from '../ProjectCard'
import { Button, Card, Em, Reveal, Section, SectionHeading, Skeleton } from '../ui'

export default function WorkPreview() {
  const { data, isPending, isError, error, refetch } = usePortfolio()
  const projects = data?.results.slice(0, 4) ?? []

  return (
    <Section tone="dark" className="border-t border-cream/10">
      <SectionHeading
        eyebrow="Selected experience"
        title={
          <>
            Hands-on work for <Em>real businesses.</Em>
          </>
        }
        description="MANDIQ.MA is a young agency. Here is the work we have done so far."
      />

      <div className="mt-14" aria-busy={isPending}>
        {isError && <ErrorNotice error={error} onRetry={refetch} />}

        {isPending && (
          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1].map((i) => (
              <Card key={i}>
                <Skeleton className="aspect-[16/10] w-full" />
                <Skeleton className="mt-6 h-6 w-2/3" />
                <Skeleton className="mt-4 h-4 w-full" />
              </Card>
            ))}
          </div>
        )}

        {data && projects.length === 0 && <p className="text-cream/75">Our work will appear here soon.</p>}

        {projects.length > 0 && (
          <ul className="grid gap-6 md:grid-cols-2">
            {projects.map((project, index) => (
              <li key={project.id}>
                <Reveal className="h-full" delay={(index % 2) * 0.1}>
                  <ProjectCard project={project} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <Button to="/work" variant="outline">
          View all our work
        </Button>
      </div>
    </Section>
  )
}