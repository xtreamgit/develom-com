// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sendMail = vi.fn()

vi.mock('nodemailer', () => ({
  default: { createTransport: () => ({ sendMail }) },
}))

const { POST } = await import('@/app/api/contact/route')

const submit = (body: Record<string, string>) =>
  POST(
    new NextRequest('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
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

describe('POST /api/contact', () => {
  let log: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    sendMail.mockReset()
    vi.stubEnv('SMTP_HOST', 'smtp.test')
    vi.stubEnv('SMTP_USER', 'user@develom.test')
    vi.stubEnv('SMTP_PASS', 'pass')
    vi.stubEnv('CONTACT_TO_EMAIL', 'team@develom.test')
    log = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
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
})
