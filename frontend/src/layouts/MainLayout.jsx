import { Outlet } from 'react-router-dom'
import ScrollToTop from '../components/ScrollToTop'
import Footer from './Footer'
import Navbar from './Navbar'

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Keyboard users can skip the navigation. Invisible until focused. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        Skip to main content
      </a>
      <ScrollToTop />
      <Navbar />
      {/* flex-1 pushes the footer to the bottom on short pages */}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}