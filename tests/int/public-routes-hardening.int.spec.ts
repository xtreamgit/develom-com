// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { ValidationError } from 'payload'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  payloadCreate: vi.fn(),
  payloadFind: vi.fn(),
  checkoutSessionsCreate: vi.fn(),
}))

vi.mock('nodemailer', () => ({
  default: { createTransport: () => ({ sendMail: mocks.sendMail }) },
}))

vi.mock('@payload-config', () => ({ default: {} }))

vi.mock('payload', async (importOriginal) => ({
  ValidationError: (await importOriginal<typeof import('payload')>()).ValidationError,
  getPayload: async () => ({
    create: mocks.payloadCreate,
    find: mocks.payloadFind,
  }),
}))

vi.mock('stripe', () => ({
  default: class {
    checkout = { sessions: { create: mocks.checkoutSessionsCreate } }
  },
}))

function postJson(url: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

describe('Public API routes hardening', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mocks.sendMail.mockResolvedValue({})
    mocks.payloadCreate.mockResolvedValue({ id: 1 })
    mocks.payloadFind.mockResolvedValue({ totalDocs: 0, docs: [] })
    mocks.checkoutSessionsCreate.mockResolvedValue({
      url: 'https://checkout.stripe.com/c/pay/test',
    })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('removes the public /api/smtp-check debug route', () => {
    const routePath = path.resolve(process.cwd(), 'src/app/api/smtp-check/route.ts')
    expect(fs.existsSync(routePath)).toBe(false)
  })

  it('prefers trusted Vercel/proxy IP headers over caller-supplied x-forwarded-for', async () => {
    const { getClientIp } = await import('@/lib/rateLimit')

    expect(
      getClientIp(
        new NextRequest('http://localhost/api/contact', {
          headers: {
            'x-forwarded-for': '1.2.3.4, 203.0.113.9',
            'x-real-ip': '203.0.113.9',
            'x-vercel-forwarded-for': '203.0.113.10',
          },
        }),
      ),
    ).toBe('203.0.113.10')

    expect(
      getClientIp(
        new NextRequest('http://localhost/api/contact', {
          headers: {
            'x-forwarded-for': '1.2.3.4, 203.0.113.9',
            'x-real-ip': '203.0.113.9',
          },
        }),
      ),
    ).toBe('203.0.113.9')
  })

  it('rate limits POST /api/contact per client IP', async () => {
    vi.stubEnv('SMTP_HOST', 'smtp.test')
    vi.stubEnv('SMTP_USER', 'user@develom.test')
    vi.stubEnv('SMTP_PASS', 'pass')
    vi.stubEnv('CONTACT_TO_EMAIL', 'team@develom.test')

    const { POST } = await import('@/app/api/contact/route')
    const body = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Hello, I would like to discuss an AI project.',
    }

    const statuses: number[] = []
    let blockedRes: Response | null = null
    for (let i = 0; i < 6; i++) {
      const res = await POST(
        postJson('http://localhost/api/contact', body, { 'x-forwarded-for': '198.51.100.1' }),
      )
      statuses.push(res.status)
      if (i === 5) blockedRes = res
    }

    expect(statuses).toEqual([200, 200, 200, 200, 200, 429])
    expect(Number(blockedRes?.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(mocks.sendMail).toHaveBeenCalledTimes(5)

    const otherClient = await POST(
      postJson('http://localhost/api/contact', body, { 'x-forwarded-for': '198.51.100.2' }),
    )
    expect(otherClient.status).toBe(200)
  })

  it('records a pilot intake and labels its notification without issuing a download', async () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.com')
    vi.stubEnv('SMTP_USER', 'test-user')
    vi.stubEnv('SMTP_PASS', 'test-password')
    const { POST } = await import('@/app/api/leads/route')
    const response = await POST(
      postJson('http://localhost/api/leads', {
        name: ' Taylor Pilot ',
        email: 'Taylor@example.com',
        company: ' Example Organization ',
        source: 'client-pilot',
      }),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(mocks.payloadCreate).toHaveBeenCalledWith({
      collection: 'leads',
      data: {
        name: 'Taylor Pilot',
        email: 'taylor@example.com',
        company: 'Example Organization',
        source: 'client-pilot',
      },
    })
    expect(mocks.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ subject: expect.stringContaining('[Client Pilot]') }),
    )
    expect(mocks.sendMail.mock.calls[0][0].replyTo).toBe('taylor@example.com')
  })

  it('leaves Reply-To unchanged for governance guide notifications', async () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.com')
    vi.stubEnv('SMTP_USER', 'test-user')
    vi.stubEnv('SMTP_PASS', 'test-password')
    const { POST } = await import('@/app/api/leads/route')

    await POST(
      postJson('http://localhost/api/leads', {
        name: 'Taylor Reader',
        email: 'taylor@example.com',
        source: 'ai-governance-guide',
      }),
    )

    expect(mocks.sendMail).toHaveBeenCalledTimes(1)
    expect(mocks.sendMail.mock.calls[0][0]).not.toHaveProperty('replyTo')
  })

  it('rejects a pilot intake without an organization', async () => {
    const { POST } = await import('@/app/api/leads/route')
    const response = await POST(
      postJson('http://localhost/api/leads', {
        name: 'Taylor Pilot',
        email: 'taylor@example.com',
        company: ' ',
        source: 'client-pilot',
      }),
    )

    expect(response.status).toBe(422)
    expect(mocks.payloadCreate).not.toHaveBeenCalled()
  })

  it('rejects a malformed pilot email before contacting Payload', async () => {
    const { POST } = await import('@/app/api/leads/route')
    const response = await POST(
      postJson('http://localhost/api/leads', {
        name: 'Taylor Pilot',
        email: 'not-an-email',
        company: 'Example Organization',
        source: 'client-pilot',
      }),
    )

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ message: 'Please enter a valid email address.' })
    expect(mocks.payloadCreate).not.toHaveBeenCalled()
  })

  it('reports stricter email validation from Payload as an invalid pilot request', async () => {
    mocks.payloadCreate.mockRejectedValueOnce(
      new ValidationError({
        errors: [{ path: 'email', message: 'Invalid email address' }],
      }),
    )
    const { POST } = await import('@/app/api/leads/route')
    const response = await POST(
      postJson('http://localhost/api/leads', {
        name: 'Taylor Pilot',
        email: 'taylor..pilot@example.com',
        company: 'Example Organization',
        source: 'client-pilot',
      }),
    )

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ message: 'Please enter a valid email address.' })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  it('returns an error when a pilot intake cannot be saved', async () => {
    mocks.payloadCreate.mockRejectedValueOnce(new Error('store unavailable'))
    const { POST } = await import('@/app/api/leads/route')
    const response = await POST(
      postJson('http://localhost/api/leads', {
        name: 'Taylor Pilot',
        email: 'taylor@example.com',
        company: 'Example Organization',
        source: 'client-pilot',
      }),
    )

    expect(response.status).toBe(503)
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  it('rate limits POST /api/leads per client IP', async () => {
    const { POST } = await import('@/app/api/leads/route')
    const body = {
      name: 'Grace Hopper',
      email: 'grace@example.com',
      company: 'Compiler Co',
    }

    const statuses: number[] = []
    let blockedRes: Response | null = null
    for (let i = 0; i < 11; i++) {
      const res = await POST(
        postJson('http://localhost/api/leads', body, { 'x-forwarded-for': '198.51.100.10' }),
      )
      statuses.push(res.status)
      if (i === 10) blockedRes = res
    }

    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(200))
    expect(statuses[10]).toBe(429)
    expect(Number(blockedRes?.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(mocks.payloadCreate).toHaveBeenCalledTimes(10)

    const otherClient = await POST(
      postJson('http://localhost/api/leads', body, { 'x-forwarded-for': '198.51.100.11' }),
    )
    expect(otherClient.status).toBe(200)
  })

  it('rate limits POST /api/newsletter per client IP', async () => {
    const { POST } = await import('@/app/api/newsletter/route')
    const body = { email: 'reader@example.com' }

    const statuses: number[] = []
    let blockedRes: Response | null = null
    for (let i = 0; i < 11; i++) {
      const res = await POST(
        postJson('http://localhost/api/newsletter', body, { 'x-forwarded-for': '198.51.100.20' }),
      )
      statuses.push(res.status)
      if (i === 10) blockedRes = res
    }

    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(200))
    expect(statuses[10]).toBe(429)
    expect(Number(blockedRes?.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(mocks.payloadFind).toHaveBeenCalledTimes(10)

    const otherClient = await POST(
      postJson('http://localhost/api/newsletter', body, { 'x-forwarded-for': '198.51.100.21' }),
    )
    expect(otherClient.status).toBe(200)
  })

  it('rate limits POST /api/chat/discovery per client IP', async () => {
    vi.stubEnv('VELOM_CLOUD_RUN_URL', 'https://velom.internal')
    vi.stubEnv('VELOM_API_SECRET', 'secret-token')

    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response('data: {"delta":{"text":"hi"}}\n\n', {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const { POST } = await import('@/app/api/chat/discovery/route')
    const body = { messages: [{ role: 'user', content: 'Hello' }] }

    const statuses: number[] = []
    let blockedRes: Response | null = null
    for (let i = 0; i < 21; i++) {
      const res = await POST(
        postJson('http://localhost/api/chat/discovery', body, {
          'x-forwarded-for': '198.51.100.30',
        }),
      )
      statuses.push(res.status)
      if (i === 20) blockedRes = res
    }

    expect(statuses.slice(0, 20)).toEqual(Array(20).fill(200))
    expect(statuses[20]).toBe(429)
    expect(Number(blockedRes?.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(fetchMock).toHaveBeenCalledTimes(20)

    const otherClient = await POST(
      postJson('http://localhost/api/chat/discovery', body, { 'x-forwarded-for': '198.51.100.31' }),
    )
    expect(otherClient.status).toBe(200)
  })

  it('rate limits POST /api/stripe/checkout per client IP', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_123')
    vi.stubEnv('STRIPE_PRICE_STARTER_MONTHLY', 'price_starter_monthly')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://develom.com')

    const { POST } = await import('@/app/api/stripe/checkout/route')
    const body = { plan: 'starter', billing: 'monthly', email: 'buyer@example.com' }

    const statuses: number[] = []
    let blockedRes: Response | null = null
    for (let i = 0; i < 11; i++) {
      const res = await POST(
        postJson('http://localhost/api/stripe/checkout', body, {
          'x-forwarded-for': '198.51.100.40',
        }),
      )
      statuses.push(res.status)
      if (i === 10) blockedRes = res
    }

    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(200))
    expect(statuses[10]).toBe(429)
    expect(Number(blockedRes?.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(mocks.checkoutSessionsCreate).toHaveBeenCalledTimes(10)

    const otherClient = await POST(
      postJson('http://localhost/api/stripe/checkout', body, {
        'x-forwarded-for': '198.51.100.41',
      }),
    )
    expect(otherClient.status).toBe(200)
  })

  it('builds Stripe success_url and cancel_url from NEXT_PUBLIC_SERVER_URL instead of request Origin', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_123')
    vi.stubEnv('STRIPE_PRICE_STARTER_MONTHLY', 'price_starter_monthly')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://staging.develom.com/')

    const { POST } = await import('@/app/api/stripe/checkout/route')
    const res = await POST(
      postJson(
        'http://localhost/api/stripe/checkout',
        { plan: 'starter', billing: 'monthly', email: 'buyer@example.com' },
        { origin: 'https://evil.example', 'x-forwarded-for': '198.51.100.50' },
      ),
    )

    expect(res.status).toBe(200)
    expect(mocks.checkoutSessionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        success_url:
          'https://staging.develom.com/portal/dashboard?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: 'https://staging.develom.com/pricing',
      }),
    )
  })

  it('falls back to https://develom.com for Stripe redirect URLs when NEXT_PUBLIC_SERVER_URL is unset', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_123')
    vi.stubEnv('STRIPE_PRICE_STARTER_MONTHLY', 'price_starter_monthly')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', '')

    const { POST } = await import('@/app/api/stripe/checkout/route')
    const res = await POST(
      postJson(
        'http://localhost/api/stripe/checkout',
        { plan: 'starter', billing: 'monthly', email: 'buyer@example.com' },
        { origin: 'https://phishing.example', 'x-forwarded-for': '198.51.100.51' },
      ),
    )

    expect(res.status).toBe(200)
    expect(mocks.checkoutSessionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        success_url: 'https://develom.com/portal/dashboard?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: 'https://develom.com/pricing',
      }),
    )
  })
})
