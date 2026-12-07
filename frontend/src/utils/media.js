/**
 * Reduces an uploaded-file address from the API to a same-site path.
 * 'http://backend:8000/media/a.jpg' becomes '/media/a.jpg', so the image is
 * always requested from the website's own address (over HTTPS in production),
 * whatever address Django thought it was running on. Anything that is not a
 * /media/ file is returned unchanged.
 */
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

/** Points an uploaded file at the API's /media/ path (same-site in development). */
export function mediaUrl(src) {
  if (!src) return src
  try {
    const { pathname, search } = new URL(src, window.location.origin)
    return pathname.startsWith('/media/') ? `${API_ORIGIN}${pathname}${search}` : src
  } catch {
    return src
  }
}