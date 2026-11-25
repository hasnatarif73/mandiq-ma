import ErrorNotice from '../components/ErrorNotice'
import PageHeader from '../components/sections/PageHeader'
import Seo from '../components/seo/Seo'
import { Button, Section, Skeleton } from '../components/ui'
import { useLegalPage } from '../hooks/useContent'

/**
 * Stored text is plain: blank lines separate blocks. A block whose first line is
 * short and has no full stop is shown with that line as a bold heading.
 * Everything is rendered as text, never as HTML, so stored text cannot inject code.
 */
function LegalBody({ body }) {
  const blocks = body.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean)

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        const [first, ...rest] = block.split('\n')
        const hasHeading = rest.length > 0 && first.length <= 60 && !first.endsWith('.')
        return (
          <div key={index}>
            {hasHeading && <h2 className="font-serif text-xl font-bold sm:text-2xl">{first}</h2>}
            <p className={`whitespace-pre-line text-ink/85 leading-relaxed ${hasHeading ? 'mt-2' : ''}`}>
              {hasHeading ? rest.join('\n') : block}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export default function LegalDocPage({ slug, fallbackTitle }) {
  const { data, isPending, isError, error, refetch } = useLegalPage(slug)
  const notFound = isError && error?.response?.status === 404
  const title = data?.title ?? fallbackTitle

  return (
    <>
      {/* Drafts, loading and failures stay out of search results */}
      <Seo title={title} noindex={!data || data.is_draft} />

      <PageHeader eyebrow="Legal" title={title} />

      <Section tone="light">
        <div className="max-w-3xl" aria-busy={isPending}>
          {isPending && (
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          )}

          {notFound && (
            <div>
              <p className="text-lg">This page is not available yet.</p>
              <Button to="/contact" className="mt-6">
                Contact us
              </Button>
            </div>
          )}

          {isError && !notFound && <ErrorNotice error={error} onRetry={refetch} />}

          {data && (
            <>
              {data.is_draft && (
                <div role="note" className="mb-10 border border-gold-dark p-5">
                  <p className="font-semibold">Draft for review</p>
                  <p className="mt-1 text-sm text-ink/80">
                    This text has not yet been reviewed by MANDIQ.MA or a legal adviser. It is not final.
                  </p>
                </div>
              )}
              <LegalBody body={data.body} />
              <p className="mt-12 border-t border-ink/15 pt-6 text-sm text-ink/70">
                Last updated:{' '}
                {new Date(data.updated_at).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </>
          )}
        </div>
      </Section>
    </>
  )
}