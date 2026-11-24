import { useSurface } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'
import Heading from './Heading'

/** Small uppercase label with a gold line before it. */
export function Eyebrow({ children, className }) {
  const surface = useSurface()
  return (
    <p
      className={cn(
        'flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em]',
        // Small text on cream stays black-ish: dark gold is too faint for it
        surface === 'dark' ? 'text-gold' : 'text-ink/70',
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-10 bg-gold" />
      {children}
    </p>
  )
}

/** Eyebrow + headline + intro paragraph. The standard opening of a section. */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  as = 'h2',
  size = 'xl',
  align = 'left',
  className,
  ...rest
}) {
  const surface = useSurface()
  const centered = align === 'center'

  return (
    <div className={cn('max-w-3xl', centered && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow className={cn('mb-5', centered && 'justify-center')}>{eyebrow}</Eyebrow>}
      <Heading as={as} size={size} {...rest}>
        {title}
      </Heading>
      {description && (
        <p className={cn('mt-6 text-lg leading-relaxed', surface === 'dark' ? 'text-cream/80' : 'text-ink/75')}>
          {description}
        </p>
      )}
    </div>
  )
}