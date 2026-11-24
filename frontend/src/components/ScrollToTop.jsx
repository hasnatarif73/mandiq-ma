import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * A single-page site keeps the old scroll position when you change page.
 * This jumps to the top on every page change, or to the #anchor if the
 * address has one (e.g. /services#marketing-strategy).
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    // 'instant' avoids a slow smooth-scroll across the whole page on navigation
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}