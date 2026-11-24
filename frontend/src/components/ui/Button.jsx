import { Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSurface } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'

const base =
  'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-200 ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

const sizes = {
  md: 'px-6 py-3 text-sm sm:text-base',
  lg: 'px-8 py-4 text-base',
}

const variants = {
  light: {
    primary: 'bg-ink text-cream hover:bg-gold hover:text-ink',
    outline: 'border border-ink text-ink hover:bg-ink hover:text-cream',
    link: 'text-ink underline decoration-gold-dark decoration-2 underline-offset-8 hover:decoration-4',
  },
  dark: {
    primary: 'bg-gold text-ink hover:bg-cream',
    outline: 'border border-gold text-gold hover:bg-gold hover:text-ink',
    link: 'text-cream underline decoration-gold decoration-2 underline-offset-8 hover:decoration-4',
  },
}

const isWebAddress = (href) => /^https?:\/\//i.test(href)

/**
 * One component, three kinds of element:
 *   <Button>                     a <button>
 *   <Button to="/contact">       a router link (page change without reload)
 *   <Button href="https://...">  a normal link; web addresses open in a new tab
 *                                (tel: and mailto: links stay in the same tab)
 * variant: 'primary' | 'outline' | 'link'     size: 'md' | 'lg'
 * loading: shows a spinner and disables the button (used by the contact form).
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  loading = false,
  disabled = false,
  className,
  children,
  type = 'button',
  ...rest
}) {
  const surface = useSurface()
  const classes = cn(base, variant !== 'link' && sizes[size], variants[surface][variant], className)

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  if (href) {
    const external = isWebAddress(href)
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
      {children}
    </button>
  )
}