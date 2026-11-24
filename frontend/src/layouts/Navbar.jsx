import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Button, Container, Logo } from '../components/ui'
import { SurfaceContext } from '../context/SurfaceContext'
import { cn } from '../utils/cn'
import { NAV_LINKS } from '../utils/constants'

const desktopLink = ({ isActive }) =>
  cn(
    'border-b-2 py-2 text-sm tracking-wide transition-colors',
    isActive ? 'border-gold text-cream' : 'border-transparent text-cream/75 hover:text-cream',
  )

const mobileLink = ({ isActive }) =>
  cn(
    'block border-l-2 py-3 pl-4 text-lg transition-colors',
    isActive ? 'border-gold text-cream' : 'border-transparent text-cream/75 hover:text-cream',
  )

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const close = () => setOpen(false)

  // Escape closes the menu and returns focus to the menu button
  useEffect(() => {
    if (!open) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <SurfaceContext.Provider value="dark">
      <header className="surface-dark sticky top-0 z-50 border-b border-cream/10 bg-ink text-cream">
        <Container className="flex h-20 items-center justify-between">
          <Link to="/" onClick={close} className="shrink-0">
            <Logo className="h-14 w-auto" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={desktopLink}>
                {link.label}
              </NavLink>
            ))}
            <Button to="/contact">Contact us</Button>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            {open ? <X aria-hidden="true" className="h-7 w-7" /> : <Menu aria-hidden="true" className="h-7 w-7" />}
          </button>
        </Container>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-cream/10 lg:hidden"
              initial={reduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              <Container className="py-6">
                <nav aria-label="Mobile">
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={mobileLink}
                      onClick={close}
                    >
                      {link.label}
                    </NavLink>
                  ))}
                  <Button to="/contact" size="lg" className="mt-6 w-full" onClick={close}>
                    Contact us
                  </Button>
                </nav>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </SurfaceContext.Provider>
  )
}