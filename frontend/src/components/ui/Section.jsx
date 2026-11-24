import { SurfaceContext } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'
import Container from './Container'

const tones = {
  light: 'bg-cream text-ink',
  // "surface-dark" switches the keyboard focus ring to bright gold (see index.css)
  dark: 'surface-dark bg-ink text-cream',
}

/**
 * A full-width band of the page.
 * tone: 'light' | 'dark'. Children automatically adapt to it.
 * contained: wrap children in the centred Container (default true).
 */
export default function Section({
  tone = 'light',
  contained = true,
  className,
  containerClassName,
  children,
  ...rest
}) {
  return (
    <SurfaceContext.Provider value={tone}>
      <section className={cn(tones[tone], 'py-20 sm:py-28', className)} {...rest}>
        {contained ? <Container className={containerClassName}>{children}</Container> : children}
      </section>
    </SurfaceContext.Provider>
  )
}