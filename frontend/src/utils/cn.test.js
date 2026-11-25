import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('joins class names and skips empty values', () => {
    expect(cn('a', false, undefined, null, 'b', '')).toBe('a b')
  })
})