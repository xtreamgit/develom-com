// @vitest-environment node
import { describe, expect, it } from 'vitest'
import nextConfig from '../../next.config'

const headersFor = async (path: string) => {
  const rules = (await nextConfig.headers?.()) ?? []
  return Object.fromEntries(
    rules
      .filter((rule) => rule.source === '/:path*' || rule.source === path)
      .flatMap((rule) => rule.headers)
      .map(({ key, value }) => [key.toLowerCase(), value]),
  )
}

describe('security headers', () => {
  it('blocks cross-origin framing of every page, including the admin', async () => {
    const headers = await headersFor('/admin/login')
    expect(headers['x-frame-options']).toBe('SAMEORIGIN')
    expect(headers['content-security-policy']).toBe("frame-ancestors 'self'")
  })

  it('sets nosniff, a referrer policy and a permissions policy', async () => {
    const headers = await headersFor('/')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['permissions-policy']).toContain('camera=()')
  })

  it('does not advertise the framework', async () => {
    const headers = await headersFor('/')
    expect(nextConfig.poweredByHeader).toBe(false)
    expect(headers['x-powered-by']).toBeUndefined()
  })
})
