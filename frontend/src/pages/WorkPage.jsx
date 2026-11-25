import { useState } from 'react'
import ErrorNotice from '../components/ErrorNotice'
import FilterGroup from '../components/FilterGroup'
import ProjectCard from '../components/ProjectCard'
import ContactCta from '../components/sections/ContactCta'
import PageHeader from '../components/sections/PageHeader'
import Seo from '../components/seo/Seo'
import { Button, Card, Em, Reveal, Section, Skeleton } from '../components/ui'
import { usePortfolio } from '../hooks/useContent'

const PAGE_SIZE = 12 // matches PortfolioPagination.page_size in the backend

const CATEGORY_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'client_work', label: 'Client work' },
  { value: 'own_brand', label: 'Our own brand' },
  { value: 'concept', label: 'Proposals and concept work' },
]

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'past', label: 'Previous' },
]

export default function WorkPage() {
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  // Empty values are left out: Axios skips undefined parameters.
  const params = {
    category: category || undefined,
    status: status || undefined,
    page: page > 1 ? page : undefined,
  }
  const { data, isPending, isError, error, refetch, isPlaceholderData } = usePortfolio(params)

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1
  const filtered = Boolean(category || status)

  // A new filter always starts again from page 1
  function changeCategory(value) {
    setCategory(value)
    setPage(1)
  }
  function changeStatus(value) {
    setStatus(value)
    setPage(1)
  }
  function resetFilters() {
    setCategory('')
    setStatus('')
    setPage(1)
  }

  return (
    <>
      <Seo
        title="Our work"
        description="Selected experience from MANDIQ.MA: social media for a retail chain, our restaurant partner Bunjoja in Narowal, our own brand and concept campaigns."
      />

      <PageHeader
        eyebrow="Our work"
        title={
          <>
            Hands-on work for <Em>real businesses.</Em>
          </>
        }
        description="MANDIQ.MA is a young agency, and its experience is practical work for real businesses. Project images will be added as they are approved."
      />

      <Section tone="light">
        <h2 className="sr-only">Projects</h2>

        <div className="flex flex-col gap-4">
          <FilterGroup label="Type" options={CATEGORY_OPTIONS} value={category} onChange={changeCategory} />
          <FilterGroup label="Status" options={STATUS_OPTIONS} value={status} onChange={changeStatus} />
        </div>

        {/* Screen readers hear the result count after each filter change */}
        <p className="mt-6 text-sm text-ink/70" role="status">
          {data && `${data.count} ${data.count === 1 ? 'project' : 'projects'}`}
        </p>

        <div className="mt-6" aria-busy={isPending || isPlaceholderData}>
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

          {data && data.results.length === 0 && (
            <div>
              <p className="text-lg">
                {filtered ? 'No projects match these filters.' : 'Our work will appear here soon.'}
              </p>
              {filtered && (
                <Button variant="outline" className="mt-6" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          )}

          {data && data.results.length > 0 && (
            <ul className={isPlaceholderData ? 'grid gap-6 opacity-60 md:grid-cols-2' : 'grid gap-6 md:grid-cols-2'}>
              {data.results.map((project) => (
                <li key={project.id}>
                  <Reveal className="h-full">
                    <ProjectCard project={project} detailed />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex items-center justify-between">
            <Button variant="outline" disabled={!data?.previous} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span className="text-sm">
              Page {page} of {totalPages}
            </span>
            <Button variant="outline" disabled={!data?.next} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </nav>
        )}
      </Section>

      <ContactCta />
    </>
  )
}