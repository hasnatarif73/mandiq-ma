import { useSurface } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'

/**
 * A pulsing placeholder shown while data loads. Give it a size with className,
 * e.g. <Skeleton className="h-6 w-2/3" />. Screen readers skip it; the page
 * that uses it should mark the loading area with aria-busy="true".
 */
export default function Skeleton({ className }) {
  const surface = useSurface()
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse motion-reduce:animate-none',
        surface === 'dark' ? 'bg-cream/10' : 'bg-ink/10',
        className,
      )}
    />
  )
}
