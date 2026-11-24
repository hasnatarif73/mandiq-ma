import { useSurface } from '../../context/SurfaceContext'
import logoOnDark from '../../assets/logos/logo-on-dark.png'
import logoOnLight from '../../assets/logos/logo-on-light.png'

/**
 * The official logo, never recoloured or stretched: only the height is set,
 * and the width follows automatically.
 * variant 'auto' picks the right file for the surrounding Section.
 *
 * To swap in new logo files later (transparent PNG or SVG), change only the
 * two imports above.
 */
export default function Logo({ variant = 'auto', className = 'h-16 w-auto' }) {
  const surface = useSurface()
  const tone = variant === 'auto' ? surface : variant
  return (
    <img
      src={tone === 'dark' ? logoOnDark : logoOnLight}
      alt="MANDIQ.MA Marketing Agency"
      width="864"
      height="711"
      className={className}
    />
  )
}