import { useSurface } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'

const sizes = {
  display: 'text-4xl leading-[1.08] sm:text-5xl lg:text-7xl',
  xl: 'text-3xl leading-tight sm:text-4xl lg:text-5xl',
  lg: 'text-2xl leading-snug sm:text-3xl',
  md: 'text-xl leading-snug sm:text-2xl',
}

/**
 * Lora bold headline. 'as' sets the HTML level (h1, h2, h3) and 'size' sets
 * how big it looks, so the page outline stays correct whatever the design.
 */
export default function Heading({ as: Tag = 'h2', size = 'xl', className, children, ...rest }) {
  return (
    <Tag className={cn(sizes[size], className)} {...rest}>
      {children}
    </Tag>
  )
}

/**
 * The gold italic emphasis word. Bright gold on black; dark gold on cream.
 * Dark gold on cream passes accessibility contrast only for LARGE text, so use
 * Em inside headlines only, never in small body text.
 */
export function Em({ children }) {
  const surface = useSurface()
  return <em className={surface === 'dark' ? 'text-gold' : 'text-gold-dark'}>{children}</em>
}