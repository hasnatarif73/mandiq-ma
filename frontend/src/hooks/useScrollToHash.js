import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scrolls to the #anchor in the address once the content that contains it has
 * loaded. Pass ready=false while data is loading, and true when it has arrived.
 */
export function useScrollToHash(ready) {
  const { hash } = useLocation()

  useEffect(() => {
    if (!ready || !hash) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (target) target.scrollIntoView()
  }, [ready, hash])
}