import { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'

const SITE_NAME = 'MANDIQ.MA'
const DEFAULT_TITLE = 'MANDIQ.MA | Marketing Agency in Narowal'
const DEFAULT_DESCRIPTION =
  'MANDIQ.MA is a marketing agency based in Narowal, Pakistan. We help businesses grow through social media, content, strategy and advertising.'

// In production VITE_SITE_URL is the real address; otherwise the current origin is used.
const siteUrl = () => (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

/**
 * Sets the page title and share/search metadata.
 * title: page name only, e.g. "Services" becomes "Services | MANDIQ.MA".
 * noindex: asks search engines to skip the page (drafts, 404).
 */
export default function Seo({ title, description = DEFAULT_DESCRIPTION, noindex = false }) {
  const { pathname } = useLocation()
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE
  const base = siteUrl()
  const url = `${base}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`
  const image = `${base}/og-image.png`

  // index.html carries static defaults for crawlers that do not run JavaScript.
  // Once React runs, remove them so each page has exactly one set of tags.
  useEffect(() => {
    document.head.querySelectorAll('[data-static-seo]').forEach((element) => element.remove())
  }, [])

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="MANDIQ.MA Marketing Agency logo" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  )
}