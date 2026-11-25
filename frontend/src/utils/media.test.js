import { describe, expect, it } from 'vitest'
import { mediaUrl } from './media'

describe('mediaUrl', () => {
  it('turns an absolute media address into a same-site path', () => {
    expect(mediaUrl('http://internal-host:8000/media/portfolio/covers/a.png')).toBe('/media/portfolio/covers/a.png')
  })

  it('leaves a relative media path alone', () => {
    expect(mediaUrl('/media/team/photos/p.png')).toBe('/media/team/photos/p.png')
  })

  it('does not touch addresses that are not media files', () => {
    expect(mediaUrl('https://cdn.example.com/image.png')).toBe('https://cdn.example.com/image.png')
  })

  it('passes empty values through', () => {
    expect(mediaUrl(null)).toBeNull()
  })
})