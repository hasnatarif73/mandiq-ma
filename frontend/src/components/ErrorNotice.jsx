import { getErrorInfo } from '../services/api'
import { Button } from './ui'

/** A friendly failure message with a retry button, for API-driven sections. */
export default function ErrorNotice({ error, onRetry }) {
  return (
    <div role="alert" className="border border-gold p-6">
      <p className="font-semibold">{getErrorInfo(error).message}</p>
      {onRetry && (
        <Button className="mt-4" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}