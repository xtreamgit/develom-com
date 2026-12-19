// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import type { Field, FieldAccess, PayloadRequest } from 'payload'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Media } from '@/collections/Media'
import { Users } from '@/collections/Users'

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  payloadCreate: vi.fn(),
}))

vi.mock('nodemailer', () => ({
  default: { createTransport: () => ({ sendMail: mocks.sendMail }) },
}))

vi.mock('@payload-config', () => ({ default: {} }))

vi.mock('payload', () => ({
  getPayload: async () => ({
    create: mocks.payloadCreate,
  }),
}))

type FieldWithAccess = {
  name: string
  access?: {
    read?: FieldAccess
  }
}

function findField(fields: Field[], name: string): FieldWithAccess | undefined {
  return fields.find(
    (field): field is Field & FieldWithAccess => 'name' in field && field.name === name,
  )
}

describe('Access control hardening', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    vi.stubEnv('PAYLOAD_SECRET', 'test-signing-secret-32-characters-long')
    mocks.sendMail.mockResolvedValue({})
    mocks.payloadCreate.mockResolvedValue({ id: 1 })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  describe('Gated AI Governance PDF download', () => {
    it('removes the PDF from public/downloads and stores it under private/downloads', () => {
      const publicPath = path.resolve(
        process.cwd(),
        'public/downloads/Develom_AI_Governance_Methods.pdf',
      )
      const privatePath = path.resolve(
        process.cwd(),
        'private/downloads/Develom_AI_Governance_Methods.pdf',
      )
      expect(fs.existsSync(publicPath)).toBe(false)
      expect(fs.existsSync(privatePath)).toBe(true)
    })

    it('blocks direct downloads without a valid token and rejects unknown slugs', async () => {
      const { GET } = await import('@/app/api/downloads/[slug]/route')

      const noToken = await GET(
        new NextRequest('http://localhost/api/downloads/ai-governance-guide'),
        {
          params: Promise.resolve({ slug: 'ai-governance-guide' }),
        },
      )
      expect(noToken.status).toBe(403)

      const badToken = await GET(
        new NextRequest('http://localhost/api/downloads/ai-governance-guide?token=forged.token'),
        { params: Promise.resolve({ slug: 'ai-governance-guide' }) },
      )
      expect(badToken.status).toBe(403)

      const unknown = await GET(new NextRequest('http://localhost/api/downloads/nonexistent'), {
        params: Promise.resolve({ slug: 'nonexistent' }),
      })
      expect(unknown.status).toBe(404)
    })

    it('rejects expired download tokens', async () => {
      const { createDownloadToken } = await import('@/lib/gatedDownloads')
      const { GET } = await import('@/app/api/downloads/[slug]/route')

      const expiredToken = createDownloadToken('ai-governance-guide', -1000)
      expect(expiredToken).toBeTruthy()

      const res = await GET(
        new NextRequest(
          `http://localhost/api/downloads/ai-governance-guide?token=${encodeURIComponent(expiredToken!)}`,
        ),
        { params: Promise.resolve({ slug: 'ai-governance-guide' }) },
      )
      expect(res.status).toBe(403)
    })

    it('issues a working downloadUrl from POST /api/leads and serves the PDF with it', async () => {
      const { POST } = await import('@/app/api/leads/route')
      const { GET } = await import('@/app/api/downloads/[slug]/route')

      const leadRes = await POST(
        new NextRequest('http://localhost/api/leads', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-forwarded-for': '198.51.100.77',
          },
          body: JSON.stringify({
            name: 'Ada Lovelace',
            email: 'ada@example.com',
            company: 'Analytical Engines',
            source: 'ai-governance-guide',
          }),
        }),
      )

      expect(leadRes.status).toBe(200)
      const body = (await leadRes.json()) as { ok: boolean; downloadUrl?: string }
      expect(body.ok).toBe(true)
      expect(body.downloadUrl).toMatch(/^\/api\/downloads\/ai-governance-guide\?token=/)

      const pdfRes = await GET(new NextRequest(`http://localhost${body.downloadUrl}`), {
        params: Promise.resolve({ slug: 'ai-governance-guide' }),
      })

      expect(pdfRes.status).toBe(200)
      expect(pdfRes.headers.get('content-type')).toBe('application/pdf')
      expect(pdfRes.headers.get('content-disposition')).toBe(
        'attachment; filename="Develom_AI_Governance_Methods.pdf"',
      )
      expect(pdfRes.headers.get('cache-control')).toBe('private, no-store')

      const buf = Buffer.from(await pdfRes.arrayBuffer())
      expect(buf.subarray(0, 5).toString('ascii')).toBe('%PDF-')
    })
  })

  describe('Users /api/users/init endpoint', () => {
    it('blocks anonymous and non-admin callers and allows admins', async () => {
      const initEndpoint = Array.isArray(Users.endpoints)
        ? Users.endpoints.find((ep) => ep.path === '/init' && ep.method === 'get')
        : undefined
      expect(initEndpoint).toBeDefined()

      const anonRes = await initEndpoint!.handler({ user: null } as unknown as PayloadRequest)
      expect(anonRes.status).toBe(403)

      const viewerRes = await initEndpoint!.handler({
        user: { id: 2, role: 'viewer' },
      } as unknown as PayloadRequest)
      expect(viewerRes.status).toBe(403)

      const adminRes = await initEndpoint!.handler({
        user: { id: 1, role: 'admin' },
      } as unknown as PayloadRequest)
      expect(adminRes.status).toBe(200)
      expect(await adminRes.json()).toEqual({ initialized: true })
    })
  })

  describe('Users collection read access', () => {
    const read = Users.access?.read as (args: { req: PayloadRequest }) => unknown

    it('denies anonymous reads', () => {
      expect(read({ req: { user: null } as PayloadRequest })).toBe(false)
    })

    it('restricts non-admin signed-in users to their own record', () => {
      expect(
        read({ req: { user: { id: 7, role: 'viewer' } } as unknown as PayloadRequest }),
      ).toEqual({ id: { equals: 7 } })
      expect(
        read({ req: { user: { id: 9, role: 'author' } } as unknown as PayloadRequest }),
      ).toEqual({ id: { equals: 9 } })
      expect(
        read({ req: { user: { id: 11, role: 'editor' } } as unknown as PayloadRequest }),
      ).toEqual({ id: { equals: 11 } })
    })

    it('allows admins to read all users', () => {
      expect(read({ req: { user: { id: 1, role: 'admin' } } as unknown as PayloadRequest })).toBe(
        true,
      )
    })
  })

  describe('Media access and creator identifiers', () => {
    const read = Media.access?.read as (args: { req: PayloadRequest }) => unknown

    it('limits anonymous reads to public assets only', () => {
      expect(read({ req: { user: null } as PayloadRequest })).toEqual({
        accessLevel: { equals: 'public' },
      })
    })

    it('allows signed-in authors/viewers to see public and internal assets, and admins/editors all', () => {
      expect(
        read({ req: { user: { id: 2, role: 'viewer' } } as unknown as PayloadRequest }),
      ).toEqual({ accessLevel: { in: ['public', 'internal'] } })
      expect(read({ req: { user: { id: 1, role: 'admin' } } as unknown as PayloadRequest })).toBe(
        true,
      )
    })

    it('hides creator and createdBy from anonymous reads while keeping them readable for signed-in users', () => {
      const creatorField = findField(Media.fields, 'creator')
      const createdByField = findField(Media.fields, 'createdBy')

      const creatorRead = creatorField?.access?.read as FieldAccess | undefined
      const createdByRead = createdByField?.access?.read as FieldAccess | undefined

      expect(creatorRead).toBeTypeOf('function')
      expect(createdByRead).toBeTypeOf('function')

      expect(creatorRead!({ req: { user: null } as PayloadRequest })).toBe(false)
      expect(createdByRead!({ req: { user: null } as PayloadRequest })).toBe(false)

      const signedInReq = { user: { id: 2, role: 'viewer' } } as unknown as PayloadRequest
      expect(creatorRead!({ req: signedInReq })).toBe(true)
      expect(createdByRead!({ req: signedInReq })).toBe(true)
    })
  })
})
