import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'
import Seo from '../components/seo/Seo'
import { Button, Em, Heading, Section } from '../components/ui'

/** Shown when a page crashes. React Router passes us the error. */
export default function ErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  console.error(error) // visible in the browser console and in any error monitoring we add later

  return (
    <>
      <Seo title="Something went wrong" noindex />
      <Section>
        <Heading as="h1" size="xl">
          Something went <Em>wrong.</Em>
        </Heading>
        <p className="mt-6 max-w-xl text-lg text-ink/75">
          We hit an unexpected problem loading this page. Please try again, or go back to the home page.
        </p>
        {/* Technical details are for developers only and never reach visitors */}
        {import.meta.env.DEV && error?.message && (
          <pre className="mt-6 max-w-full overflow-x-auto border border-ink/20 p-4 text-sm">{error.message}</pre>
        )}
        <div className="mt-10 flex flex-wrap gap-4">
          <Button onClick={() => window.location.reload()}>Try again</Button>
          {/* A plain link (full reload) works even if the router itself is what broke */}
          <Button href="/" variant="outline">
            Go to home page
          </Button>
        </div>
      </Section>
    </>
  )
}