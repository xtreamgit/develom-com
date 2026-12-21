// @vitest-environment node
import { hasRemoteMatch } from 'next/dist/shared/lib/match-remote-pattern'
import { describe, expect, it } from 'vitest'
import nextConfig from '../../next.config'

function allowsImage(url: string) {
  const { images } = nextConfig
  return hasRemoteMatch(images?.domains ?? [], images?.remotePatterns ?? [], new URL(url))
}

describe('image optimizer remote sources', () => {
  it('accepts absolute Payload media URLs used by published blog posts', () => {
    expect(
      allowsImage('https://develom-com.vercel.app/api/media/file/header_euaiact_aug2.png'),
    ).toBe(true)
  })

  it.each([
    'http://develom-com.vercel.app/api/media/file/header_euaiact_aug2.png',
    'https://other-project.vercel.app/api/media/file/header_euaiact_aug2.png',
    'https://develom-com.vercel.app/api/blog-posts',
  ])('rejects unrelated remote URLs (%s)', (url) => {
    expect(allowsImage(url)).toBe(false)
  })
})
