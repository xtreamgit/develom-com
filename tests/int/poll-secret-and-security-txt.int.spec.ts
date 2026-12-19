// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  payloadFind: vi.fn(),
  payloadUpdate: vi.fn(),
}))

vi.mock('@payload-config', () => ({ default: {} }))

vi.mock('payload', () => ({
  getPayload: async () => ({
    find: mocks.payloadFind,
    update: mocks.payloadUpdate,
  }),
}))

describe('poll secret constant-time verification', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    mocks.payloadFind.mockResolvedValue({ docs: [{ id: 1, postTitle: 'Approved post' }] })
    mocks.payloadUpdate.mockResolvedValue({ id: 1, platformNotified: true })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('accepts the exact secret and rejects wrong or missing secrets of any length', async () => {
    const { isValidPollSecret } = await import('@/lib/pollSecret')

    expect(isValidPollSecret('super-secret-value', 'super-secret-value')).toBe(true)
    expect(isValidPollSecret('super-secret-valuX', 'super-secret-value')).toBe(false)
    expect(isValidPollSecret('short', 'super-secret-value')).toBe(false)
    expect(isValidPollSecret('super-secret-value-extra', 'super-secret-value')).toBe(false)
    expect(isValidPollSecret('', 'super-secret-value')).toBe(false)
    expect(isValidPollSecret(null, 'super-secret-value')).toBe(false)
    expect(isValidPollSecret('super-secret-value', '')).toBe(false)
  })

  it('GET /api/social-posts/poll enforces SOCIAL_POLL_SECRET', async () => {
    const { GET } = await import('@/app/api/social-posts/poll/route')

    vi.stubEnv('SOCIAL_POLL_SECRET', '')
    const unconfigured = await GET(new NextRequest('http://localhost/api/social-posts/poll'))
    expect(unconfigured.status).toBe(503)

    vi.stubEnv('SOCIAL_POLL_SECRET', 'correct-poll-secret')

    const missing = await GET(new NextRequest('http://localhost/api/social-posts/poll'))
    expect(missing.status).toBe(403)

    const wrongSameLen = await GET(
      new NextRequest('http://localhost/api/social-posts/poll', {
        headers: { 'x-poll-secret': 'correct-poll-secreX' },
      }),
    )
    expect(wrongSameLen.status).toBe(403)

    const wrongDiffLen = await GET(
      new NextRequest('http://localhost/api/social-posts/poll', {
        headers: { 'x-poll-secret': 'nope' },
      }),
    )
    expect(wrongDiffLen.status).toBe(403)

    const ok = await GET(
      new NextRequest('http://localhost/api/social-posts/poll', {
        headers: { 'x-poll-secret': 'correct-poll-secret' },
      }),
    )
    expect(ok.status).toBe(200)
    await expect(ok.json()).resolves.toEqual({ posts: [{ id: 1, postTitle: 'Approved post' }] })
    expect(mocks.payloadFind).toHaveBeenCalledTimes(1)
  })

  it('POST /api/social-posts/mark-notified/[id] enforces SOCIAL_POLL_SECRET', async () => {
    const { POST } = await import('@/app/api/social-posts/mark-notified/[id]/route')
    const params = { params: Promise.resolve({ id: '42' }) }

    vi.stubEnv('SOCIAL_POLL_SECRET', '')
    const unconfigured = await POST(
      new NextRequest('http://localhost/api/social-posts/mark-notified/42', { method: 'POST' }),
      params,
    )
    expect(unconfigured.status).toBe(503)

    vi.stubEnv('SOCIAL_POLL_SECRET', 'correct-poll-secret')

    const wrong = await POST(
      new NextRequest('http://localhost/api/social-posts/mark-notified/42', {
        method: 'POST',
        headers: { 'x-poll-secret': 'wrong-secret' },
      }),
      params,
    )
    expect(wrong.status).toBe(403)
    expect(mocks.payloadUpdate).not.toHaveBeenCalled()

    const ok = await POST(
      new NextRequest('http://localhost/api/social-posts/mark-notified/42', {
        method: 'POST',
        headers: { 'x-poll-secret': 'correct-poll-secret' },
      }),
      params,
    )
    expect(ok.status).toBe(200)
    await expect(ok.json()).resolves.toEqual({ ok: true })
    expect(mocks.payloadUpdate).toHaveBeenCalledWith({
      collection: 'social-posts',
      id: '42',
      data: { platformNotified: true },
    })
  })
})

describe('security.txt', () => {
  it('provides an RFC 9116 security.txt under public/.well-known', () => {
    const filePath = path.resolve(process.cwd(), 'public/.well-known/security.txt')
    expect(fs.existsSync(filePath)).toBe(true)

    const content = fs.readFileSync(filePath, 'utf8')
    expect(content).toContain('Contact: https://develom.com/trust')
    expect(content).toContain('Canonical: https://develom.com/.well-known/security.txt')
    expect(content).toContain('Preferred-Languages: en')

    const expiresMatch = content.match(/^Expires:\s*(.+)$/m)
    expect(expiresMatch).not.toBeNull()
    const expiresAt = Date.parse(expiresMatch![1].trim())
    expect(Number.isNaN(expiresAt)).toBe(false)
    expect(expiresAt).toBeGreaterThan(Date.now())
  })
})
