import { useSurface } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'

/** A bordered content block. interactive: gold border on hover (for clickable cards). */
export default function Card({ as: Tag = 'div', interactive = false, className, children, ...rest }) {
  const surface = useSurface()
  return (
    <Tag
      className={cn(
        'border p-6 sm:p-8',
        surface === 'dark' ? 'border-cream/15 bg-cream/[0.03]' : 'border-ink/15 bg-cream',
        interactive && 'transition-colors duration-200 hover:border-gold',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}