import { createHmac, randomUUID } from 'node:crypto'
import { after, NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { createRateLimiter, getClientIp } from '@/lib/rateLimit'

const checkClientRateLimit = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])

const deliveryFailed = () =>
  NextResponse.json(
    {
      message:
        "We couldn't send your message. Please try again, or email us at contact@agents.develom.com.",
    },
    { status: 503 },
  )

async function sendOnboardingWebhook(
  endpoint: string,
  { name, email, company, message }: Record<'name' | 'email' | 'company' | 'message', string>,
) {
  const secret = process.env.ONBOARDING_WEBHOOK_SECRET
  if (!secret) {
    console.error('[onboarding-webhook] ONBOARDING_WEBHOOK_SECRET is not configured')
    return
  }

  const deliveryId = randomUUID()
  try {
    const url = new URL(endpoint)
    if (url.protocol !== 'https:') {
      console.error('[onboarding-webhook] ONBOARDING_WEBHOOK_URL must use HTTPS')
      return
    }

    const body = JSON.stringify({
      event: 'client.demo_requested',
      webhookTimestamp: Date.now(),
      deliveryId,
      data: { name, email, company, message },
    })
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-delivery-id': deliveryId,
        'x-dvlm-signature': createHmac('sha256', secret).update(body).digest('hex'),
      },
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) {
      console.error('[onboarding-webhook] Receiver returned an error', {
        deliveryId,
        status: response.status,
      })
    }
  } catch {
    console.error('[onboarding-webhook] Delivery failed', { deliveryId })
  }
}

export async function POST(req: NextRequest) {
  const clientLimit = checkClientRateLimit(getClientIp(req))
  if (!clientLimit.allowed) {
    return NextResponse.json(
      { message: 'Too many submissions. Please try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(clientLimit.retryAfterSeconds) } },
    )
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 })
  }

  const { name, email, company, service, message } = body as {
    name?: string
    email?: string
    company?: string
    service?: string
    message?: string
  }

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return NextResponse.json({ message: 'Please enter your full name.' }, { status: 422 })
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 422 })
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    return NextResponse.json(
      { message: 'Please include a message (at least 10 characters).' },
      { status: 422 },
    )
  }

  const trimmed = {
    name: name.trim(),
    email: email.trim(),
    company: typeof company === 'string' ? company.trim() : '',
    service: typeof service === 'string' ? service.trim() : '',
    message: message.trim(),
    submittedAt: new Date().toISOString(),
  }

  const html = {
    name: escapeHtml(trimmed.name),
    email: escapeHtml(trimmed.email),
    mailto: trimmed.email.split('@').map(encodeURIComponent).join('@'),
    company: escapeHtml(trimmed.company),
    service: escapeHtml(trimmed.service),
    message: escapeHtml(trimmed.message),
  }

  const smtpHost = process.env.SMTP_HOST
  const smtpPort = parseInt(process.env.SMTP_PORT ?? '465', 10)
  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS
  const toEmail = process.env.CONTACT_TO_EMAIL ?? 'contact@agents.develom.com'
  const fromEmail = process.env.EMAIL_FROM ?? smtpUser ?? 'contact@develom.com'

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.error('[contact-form] SMTP is not configured; submission was not delivered')
    return deliveryFailed()
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    const internalText = [
      `Name: ${trimmed.name}`,
      `Email: ${trimmed.email}`,
      trimmed.company ? `Company: ${trimmed.company}` : null,
      trimmed.service ? `Service: ${trimmed.service}` : null,
      '',
      `Message:\n${trimmed.message}`,
      '',
      `Submitted: ${trimmed.submittedAt}`,
    ]
      .filter((l) => l !== null)
      .join('\n')

    await transporter.sendMail({
      from: `Develom Contact <${fromEmail}>`,
      to: toEmail,
      replyTo: trimmed.email,
      subject: `New contact: ${trimmed.name}${trimmed.company ? ` — ${trimmed.company}` : ''}`,
      text: internalText,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a2e">
          <div style="background:#0a0f2e;padding:24px 32px;border-radius:8px 8px 0 0">
            <p style="color:#f59e0b;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;margin:0 0 8px">New Contact Form Submission</p>
            <h1 style="color:#fff;font-size:22px;margin:0">${html.name}${trimmed.company ? ` &mdash; ${html.company}` : ''}</h1>
          </div>
          <div style="background:#f8f9ff;padding:24px 32px;border-radius:0 0 8px 8px;border:1px solid #e5e7eb;border-top:none">
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;color:#6b7280;width:100px;vertical-align:top">Name</td><td style="padding:8px 0;font-weight:600">${html.name}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Email</td><td style="padding:8px 0"><a href="mailto:${html.mailto}" style="color:#0a0f2e">${html.email}</a></td></tr>
              ${trimmed.company ? `<tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Company</td><td style="padding:8px 0">${html.company}</td></tr>` : ''}
              ${trimmed.service ? `<tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Service</td><td style="padding:8px 0">${html.service}</td></tr>` : ''}
              <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Message</td><td style="padding:8px 0;white-space:pre-wrap">${html.message}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Submitted</td><td style="padding:8px 0;color:#9ca3af;font-size:13px">${trimmed.submittedAt}</td></tr>
            </table>
            <div style="margin-top:20px">
              <a href="mailto:${html.mailto}?subject=Re: Your inquiry to Develom" style="display:inline-block;background:#0a0f2e;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px">Reply to ${html.name}</a>
            </div>
          </div>
        </div>`,
    })
  } catch (err) {
    console.error('[contact-form] SMTP error', err)
    return deliveryFailed()
  }

  const onboardingUrl = process.env.ONBOARDING_WEBHOOK_URL?.trim()
  if (body.intent === 'discovery-call' && onboardingUrl) {
    after(() => sendOnboardingWebhook(onboardingUrl, trimmed))
  }

  return NextResponse.json({ ok: true }, { status: 200 })
}
