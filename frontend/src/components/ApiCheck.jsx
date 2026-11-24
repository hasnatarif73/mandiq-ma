import { Button, Skeleton } from './ui'
import { useServices, useSiteSettings } from '../hooks/useContent'
import { getErrorInfo } from '../services/api'

export default function ApiCheck() {
  const settings = useSiteSettings()
  const services = useServices()

  if (settings.isPending || services.isPending) {
    return (
      <div className="mt-10 space-y-3" aria-busy="true">
        <Skeleton className="h-5 w-64" />
        <Skeleton className="h-5 w-48" />
      </div>
    )
  }

  const failure = settings.error || services.error
  if (failure) {
    return (
      <div className="mt-10" role="alert">
        <p className="font-semibold">{getErrorInfo(failure).message}</p>
        <Button
          className="mt-4"
          onClick={() => {
            settings.refetch()
            services.refetch()
          }}
        >
          Try again
        </Button>
      </div>
    )
  }

  return (
    <ul className="mt-10 list-disc space-y-2 pl-5">
      <li>{services.data.length} services loaded from the API</li>
      <li>Phone from the API: {settings.data.phone}</li>
    </ul>
  )
}