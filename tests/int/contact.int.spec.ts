// @vitest-environment node
import { createHmac } from 'node:crypto'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sendMail = vi.fn()
const after = vi.fn<(callback: () => Promise<void>) => void>()
const fetch = vi.fn<typeof globalThis.fetch>()

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (callback: () => Promise<void>) => after(callback),
}))

vi.mock('nodemailer', () => ({
  default: { createTransport: () => ({ sendMail }) },
}))

const { POST } = await import('@/app/api/contact/route')

let requestCount = 0
const submit = (body: Record<string, string>) =>
  POST(
    new NextRequest('http://localhost/api/contact', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': `198.51.100.${++requestCount}`,
      },
      body: JSON.stringify(body),
    }),
  )

const attack = {
  name: '<img src=x onerror=alert(1)> Mallory',
  email: 'victim@example.com',
  company: '<a href="https://evil.example">Acme</a>',
  service: '<b>AI</b>',
  message: '<script>steal()</script> Your account is locked, sign in at https://evil.example',
}

const discoveryCall = {
  intent: 'discovery-call',
  name: '  Taylor Prospect  ',
  email: 'taylor@example.test',
  company: '  Example Co  ',
  message: '  I would like to discuss a demo.  ',
}

const webhookUrl = 'https://onboarding.example.test/webhook'
const webhookSecret = 'test-signing-secret'

describe('POST /api/contact', () => {
  let log: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    sendMail.mockReset()
    after.mockReset()
    fetch.mockReset()
    vi.stubGlobal('fetch', fetch)
    vi.stubEnv('ONBOARDING_WEBHOOK_URL', webhookUrl)
    vi.stubEnv('ONBOARDING_WEBHOOK_SECRET', webhookSecret)
    vi.stubEnv('SMTP_HOST', 'smtp.test')
    vi.stubEnv('SMTP_USER', 'user@develom.test')
    vi.stubEnv('SMTP_PASS', 'pass')
    vi.stubEnv('CONTACT_TO_EMAIL', 'team@develom.test')
    log = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('escapes visitor input in the notification HTML', async () => {
    const res = await submit(attack)
    expect(res.status).toBe(200)

    const { html } = sendMail.mock.calls[0][0]
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<a href="https://evil.example"')
    expect(html).not.toContain('<b>AI</b>')
    expect(html).toContain('&lt;script&gt;steal()&lt;/script&gt;')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt; Mallory')
    expect(html).toContain('href="mailto:victim@example.com"')
  })

  it('only emails the team, never the visitor-supplied address', async () => {
    await submit(attack)

    expect(sendMail).toHaveBeenCalledTimes(1)
    expect(sendMail.mock.calls[0][0].to).toBe('team@develom.test')
    expect(sendMail.mock.calls[0][0].replyTo).toBe(attack.email)
  })

  it('does not log visitor PII', async () => {
    await submit(attack)

    const logged = JSON.stringify(log.mock.calls)
    expect(logged).not.toContain(attack.email)
    expect(logged).not.toContain('Mallory')
    expect(logged).not.toContain('steal()')
  })

  it('returns 503 with a fallback address when SMTP is not configured', async () => {
    vi.stubEnv('SMTP_HOST', '')

    const res = await submit(attack)

    expect(res.status).toBe(503)
    expect((await res.json()).message).toContain('contact@agents.develom.com')
    expect(sendMail).not.toHaveBeenCalled()
  })

  it('returns 503 with a fallback address when sending fails', async () => {
    sendMail.mockRejectedValueOnce(new Error('SMTP connection refused'))

    const res = await submit(attack)

    expect(res.status).toBe(503)
    expect((await res.json()).message).toContain('contact@agents.develom.com')
  })

  it('schedules a signed onboarding event after sending a discovery-call email', async () => {
    fetch.mockResolvedValueOnce(new Response(null, { status: 204 }))
    const before = Date.now()

    const res = await submit(discoveryCall)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(sendMail).toHaveBeenCalledBefore(after)
    expect(after).toHaveBeenCalledTimes(1)
    expect(fetch).not.toHaveBeenCalled()

    await after.mock.calls[0][0]()

    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, request] = fetch.mock.calls[0]
    const body = String(request?.body)
    const event = JSON.parse(body)
    expect(String(url)).toBe(webhookUrl)
    expect(request).toMatchObject({
      method: 'POST',
      redirect: 'error',
      signal: expect.any(AbortSignal),
      headers: {
        'content-type': 'application/json',
        'x-delivery-id': event.deliveryId,
        'x-dvlm-signature': createHmac('sha256', webhookSecret).update(body).digest('hex'),
      },
    })
    expect(event).toEqual({
      event: 'client.demo_requested',
      webhookTimestamp: expect.any(Number),
      deliveryId: expect.stringMatching(/^[a-f\d-]{36}$/),
      data: {
        name: 'Taylor Prospect',
        email: 'taylor@example.test',
        company: 'Example Co',
        message: 'I would like to discuss a demo.',
      },
    })
    expect(event.webhookTimestamp).toBeGreaterThanOrEqual(before)
    expect(event.webhookTimestamp).toBeLessThanOrEqual(Date.now())
  })

  it('does not schedule onboarding for security reviews', async () => {
    const res = await submit({ ...attack, service: 'Security review' })

    expect(res.status).toBe(200)
    expect(sendMail).toHaveBeenCalledOnce()
    expect(after).not.toHaveBeenCalled()
  })

  it('does not schedule onboarding when the URL is unset', async () => {
    vi.stubEnv('ONBOARDING_WEBHOOK_URL', undefined)

    expect((await submit(discoveryCall)).status).toBe(200)
    expect(after).not.toHaveBeenCalled()
  })

  it('does not schedule onboarding for an invalid discovery-call submission', async () => {
    expect((await submit({ ...discoveryCall, email: 'invalid' })).status).toBe(422)
    expect(sendMail).not.toHaveBeenCalled()
    expect(after).not.toHaveBeenCalled()
  })

  it('does not schedule onboarding when the discovery-call email fails', async () => {
    sendMail.mockRejectedValueOnce(new Error('SMTP connection refused'))

    expect((await submit(discoveryCall)).status).toBe(503)
    expect(after).not.toHaveBeenCalled()
  })

  it('logs missing signing configuration without sending an unsigned event', async () => {
    vi.stubEnv('ONBOARDING_WEBHOOK_SECRET', undefined)

    expect((await submit(discoveryCall)).status).toBe(200)
    await after.mock.calls[0][0]()

    expect(fetch).not.toHaveBeenCalled()
    expect(console.error).toHaveBeenCalledWith(
      '[onboarding-webhook] ONBOARDING_WEBHOOK_SECRET is not configured',
    )
  })

  it.each(['network', 'HTTP'])('only logs a webhook %s failure', async (kind) => {
    if (kind === 'network') {
      fetch.mockRejectedValueOnce(new Error(`Unreachable: ${webhookUrl}`))
    } else {
      fetch.mockResolvedValueOnce(new Response(discoveryCall.email, { status: 503 }))
    }

    expect((await submit(discoveryCall)).status).toBe(200)
    await expect(after.mock.calls[0][0]()).resolves.toBeUndefined()

    expect(console.error).toHaveBeenCalledOnce()
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls)
    expect(logged).not.toContain(discoveryCall.email)
    expect(logged).not.toContain(webhookUrl)
    expect(logged).not.toContain(webhookSecret)
  })
})
