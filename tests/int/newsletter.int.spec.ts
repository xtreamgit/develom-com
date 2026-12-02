import { getPayload, Payload } from 'payload'
import { NextRequest } from 'next/server'
import config from '@/payload.config'
import { POST } from '@/app/api/newsletter/route'

import { describe, it, beforeAll, afterAll, expect } from 'vitest'

let payload: Payload
const email = `subscriber-${Date.now()}@example.com`

function subscribe(body: unknown) {
  return POST(
    new NextRequest('http://localhost/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  )
}

async function findSubscribers() {
  return payload.find({
    collection: 'leads',
    where: { email: { equals: email } },
  })
}

describe('POST /api/newsletter', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    await payload.delete({ collection: 'leads', where: { email: { equals: email } } })
  })

  it('stores an email-only subscriber as a blog-newsletter lead', async () => {
    const res = await subscribe({ email: `  ${email.toUpperCase()} ` })

    expect(res.status).toBe(200)
    const { docs } = await findSubscribers()
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({ email, source: 'blog-newsletter' })
    expect(docs[0].name ?? null).toBeNull()
  })

  it('does not store the same subscriber twice', async () => {
    const res = await subscribe({ email })

    expect(res.status).toBe(200)
    expect((await findSubscribers()).totalDocs).toBe(1)
  })

  it('rejects an invalid email', async () => {
    const res = await subscribe({ email: 'not-an-email' })

    expect(res.status).toBe(422)
    expect(await res.json()).toEqual({ message: 'Please enter a valid email address.' })
  })

  it('rejects an email that Payload considers invalid', async () => {
    const res = await subscribe({ email: 'alex..lee@example.com' })

    expect(res.status).toBe(422)
    expect(await res.json()).toEqual({ message: 'Please enter a valid email address.' })
  })
})
