import { NextRequest, NextResponse } from 'next/server'
import { getPayload, ValidationError } from 'payload'
import configPromise from '@payload-config'
import { createRateLimiter, getClientIp } from '@/lib/rateLimit'

const NEWSLETTER_SOURCE = 'blog-newsletter'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const checkClientRateLimit = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 })

export async function POST(req: NextRequest) {
  const clientLimit = checkClientRateLimit(getClientIp(req))
  if (!clientLimit.allowed) {
    return NextResponse.json(
      { message: 'Too many requests. Please try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(clientLimit.retryAfterSeconds) } },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 })
  }

  const rawEmail = (body as { email?: unknown } | null)?.email
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 422 })
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const existing = await payload.find({
      collection: 'leads',
      where: { and: [{ email: { equals: email } }, { source: { equals: NEWSLETTER_SOURCE } }] },
      limit: 1,
      depth: 0,
    })
    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'leads',
        data: { email, source: NEWSLETTER_SOURCE },
      })
    }
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 422 })
    }
    console.error('[newsletter] DB error', err)
    return NextResponse.json(
      { message: 'Something went wrong. Please try again.' },
      { status: 500 },
    )
  }

  return NextResponse.json({ ok: true }, { status: 200 })
}
