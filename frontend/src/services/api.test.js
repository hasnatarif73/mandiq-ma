import { describe, expect, it } from 'vitest'
import { axiosError } from '../test/test-utils'
import { getErrorInfo } from './api'

describe('getErrorInfo', () => {
  it('explains a network failure', () => {
    const info = getErrorInfo(axiosError())
    expect(info.kind).toBe('network')
    expect(info.message).toMatch(/could not reach the server/i)
  })

  it('explains a timeout', () => {
    const error = axiosError()
    error.code = 'ECONNABORTED'
    expect(getErrorInfo(error).kind).toBe('timeout')
  })

  it('maps 429 to a rate-limit message', () => {
    expect(getErrorInfo(axiosError(429)).kind).toBe('rate_limit')
  })

  it('turns 400 field errors into one message per field', () => {
    const info = getErrorInfo(axiosError(400, { email: ['Bad email.', 'Second'], name: ['Too short.'] }))
    expect(info.kind).toBe('validation')
    expect(info.fieldErrors).toEqual({ email: 'Bad email.', name: 'Too short.' })
  })

  it('maps 404 and 500 errors', () => {
    expect(getErrorInfo(axiosError(404)).kind).toBe('not_found')
    expect(getErrorInfo(axiosError(500)).kind).toBe('server')
  })

  it('handles errors that are not Axios errors', () => {
    const info = getErrorInfo(new Error('boom'))
    expect(info.kind).toBe('unknown')
    expect(info.message).not.toContain('boom') // internal details never reach visitors
  })
})