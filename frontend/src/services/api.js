import axios from 'axios'

// '/api/v1' is relative: in development Vite forwards it to Django, and in
// production Nginx does. No secrets and no cookies are involved, because the
// public API is anonymous.
export const api = axios.create({
  // Empty in development (Vite proxies /api). On Render it is the API's https address.
  baseURL: `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api/v1`,
  timeout: 60000,
  headers: { Accept: 'application/json' },
})
const GENERIC = 'Something went wrong. Please try again.'

/**
 * Turns any error into { kind, message, fieldErrors } so screens never have
 * to understand Axios or Django error shapes.
 * fieldErrors is { fieldName: 'first message' } for 400 validation errors.
 */
export function getErrorInfo(error) {
  if (!axios.isAxiosError(error)) {
    return { kind: 'unknown', message: GENERIC, fieldErrors: {} }
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return {
      kind: 'timeout',
      message: 'The server took too long to respond. Please try again.',
      fieldErrors: {},
    }
  }

  if (!error.response) {
    return {
      kind: 'network',
      message: 'We could not reach the server. Please check your connection and try again.',
      fieldErrors: {},
    }
  }

  const { status, data } = error.response

  if (status === 429) {
    return {
      kind: 'rate_limit',
      message: 'Too many attempts. Please wait a while before trying again.',
      fieldErrors: {},
    }
  }

  if (status === 400 && data && typeof data === 'object') {
    const fieldErrors = {}
    for (const [field, value] of Object.entries(data)) {
      fieldErrors[field] = Array.isArray(value) ? String(value[0]) : String(value)
    }
    return {
      kind: 'validation',
      message: 'Please check the highlighted fields and try again.',
      fieldErrors,
    }
  }

  if (status === 404) {
    return { kind: 'not_found', message: 'We could not find that.', fieldErrors: {} }
  }

  if (status >= 500) {
    return {
      kind: 'server',
      message: 'Our server had a problem. Please try again in a moment.',
      fieldErrors: {},
    }
  }

  return { kind: 'unknown', message: GENERIC, fieldErrors: {} }
}