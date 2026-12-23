import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { getPayload, ValidationError } from 'payload'
import configPromise from '@payload-config'
import { createRateLimiter, getClientIp } from '@/lib/rateLimit'
import { buildGatedDownloadUrl } from '@/lib/gatedDownloads'

const checkClientRateLimit = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 })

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

  const { name, email, company, source } = body as {
    name?: string
    email?: string
    company?: string
    source?: string
  }
  const leadSource = typeof source === 'string' ? source.trim() : 'ai-governance-guide'
  const isPilot = leadSource === 'client-pilot'

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return NextResponse.json({ message: 'Please enter your full name.' }, { status: 422 })
  }
  if (
    !email ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    (isPilot && email.length > 254)
  ) {
    return NextResponse.json(
      { message: 'Please enter a valid email address.' },
      { status: isPilot ? 400 : 422 },
    )
  }

  const trimmed = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    company: typeof company === 'string' ? company.trim() : undefined,
    source: leadSource,
  }
  if (isPilot && (!trimmed.company || trimmed.name.length > 120 || trimmed.company.length > 160)) {
    return NextResponse.json(
      { message: 'Please check your name, email, and organization.' },
      { status: 422 },
    )
  }

  try {
    const payload = await getPayload({ config: configPromise })
    await payload.create({
      collection: 'leads',
      data: trimmed,
    })
  } catch (err) {
    if (isPilot) {
      if (err instanceof ValidationError && err.data.errors.some(({ path }) => path === 'email')) {
        return NextResponse.json(
          { message: 'Please enter a valid email address.' },
          { status: 400 },
        )
      }
      console.error('[leads] Pilot lead could not be saved')
      return NextResponse.json(
        { message: 'Could not save your pilot request. Please try again.' },
        { status: 503 },
      )
    }
    console.error('[leads] DB insert error', err)
  }

  const smtpHost = process.env.SMTP_HOST
  const smtpPort = parseInt(process.env.SMTP_PORT ?? '465', 10)
  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS
  const toEmail = process.env.CONTACT_TO_EMAIL || 'hector@develom.com'
  const fromEmail = process.env.EMAIL_FROM ?? smtpUser ?? 'contact@develom.com'
  const leadLabel = isPilot ? 'Client Pilot' : 'AI Governance Guide'

  if (smtpHost && smtpUser && smtpPass) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      } as any)

      await transporter.sendMail({
        from: `Develom <${fromEmail}>`,
        to: toEmail,
        ...(isPilot ? { replyTo: trimmed.email } : {}),
        subject: `New lead: ${trimmed.name}${trimmed.company ? ` — ${trimmed.company}` : ''} [${leadLabel}]`,
        text: [
          `New lead captured via ${leadLabel} page.`,
          '',
          `Name: ${trimmed.name}`,
          `Email: ${trimmed.email}`,
          trimmed.company ? `Company: ${trimmed.company}` : null,
          `Source: ${trimmed.source}`,
          '',
          `Submitted: ${new Date().toISOString()}`,
        ]
          .filter((l) => l !== null)
          .join('\n'),
      })
    } catch (err) {
      console.error('[leads] SMTP error', err)
    }
  }

  const downloadUrl = buildGatedDownloadUrl(trimmed.source)

  return NextResponse.json(downloadUrl ? { ok: true, downloadUrl } : { ok: true }, { status: 200 })
}
