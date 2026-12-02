// @vitest-environment node
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  messagesCreate: vi.fn(),
  payloadCreate: vi.fn(),
  payloadUpdate: vi.fn(),
  payloadCount: vi.fn(),
}))

vi.mock('@payload-config', () => ({ default: {} }))

vi.mock('payload', () => ({
  getPayload: async () => ({
    create: mocks.payloadCreate,
    update: mocks.payloadUpdate,
    count: mocks.payloadCount,
  }),
}))

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { create: mocks.messagesCreate }
  },
}))

const recommendation = {
  summary: 'Summary',
  solutions: [],
  implementationPath: 'Path',
  risks: [],
  nextStep: 'Next',
}

const validBody = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: 'Analytical Engines',
  answers: {
    companySize: '51–200 employees',
    industry: 'Financial Services',
    challenges: ['Manual data entry'],
    primaryGoal: 'Reduce operational costs',
    techTeamSize: '1–5 engineers',
    infrastructure: 'AWS',
    compliance: ['SOC 2'],
    aiExperience: 'Informally using ChatGPT or Copilot',
    biggestBottleneck: 'Reconciling invoices by hand',
  },
}

let ipCounter = 0

function request(body: unknown, ip = `203.0.113.${++ipCounter}`) {
  return new NextRequest('http://localhost/api/interviews', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

async function loadRoute() {
  vi.resetModules()
  return import('@/app/api/interviews/route')
}

describe('POST /api/interviews', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mocks.payloadCreate.mockResolvedValue({ id: 1 })
    mocks.payloadUpdate.mockResolvedValue({})
    mocks.payloadCount.mockResolvedValue({ totalDocs: 0 })
    mocks.messagesCreate.mockResolvedValue({
      content: [{ type: 'text', text: JSON.stringify(recommendation) }],
    })
  })

  it('returns a recommendation for a legitimate submission', async () => {
    const { POST } = await loadRoute()
    const res = await POST(request(validBody))

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, recommendation })
    expect(mocks.messagesCreate).toHaveBeenCalledTimes(1)
    expect(mocks.payloadCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ answers: validBody.answers, status: 'pending' }),
      }),
    )
  })

  it('rejects oversized request bodies before touching the database or Claude', async () => {
    const { POST } = await loadRoute()
    const res = await POST(
      request({ ...validBody, answers: { ...validBody.answers, padding: 'x'.repeat(100_000) } }),
    )

    expect(res.status).toBe(413)
    expect(mocks.payloadCreate).not.toHaveBeenCalled()
    expect(mocks.messagesCreate).not.toHaveBeenCalled()
  })

  it('rejects oversized streamed bodies that omit Content-Length', async () => {
    const { POST } = await loadRoute()
    const chunk = new TextEncoder().encode('x'.repeat(4096))
    let sent = 0
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (sent++ < 64) controller.enqueue(chunk)
        else controller.close()
      },
    })
    const req = new NextRequest('http://localhost/api/interviews', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: stream,
      duplex: 'half',
    } as ConstructorParameters<typeof NextRequest>[1])

    expect(req.headers.get('content-length')).toBeNull()
    const res = await POST(req)

    expect(res.status).toBe(413)
    expect(sent).toBeLessThan(64)
    expect(mocks.messagesCreate).not.toHaveBeenCalled()
  })

  it('does not call Claude when the interview cannot be recorded', async () => {
    mocks.payloadCreate.mockRejectedValue(new Error('ValidationError: email'))
    const { POST } = await loadRoute()
    const res = await POST(request(validBody))

    expect(res.status).toBe(500)
    expect(mocks.messagesCreate).not.toHaveBeenCalled()
  })

  it('rejects overlong answers instead of forwarding them to Claude', async () => {
    const { POST } = await loadRoute()
    const res = await POST(
      request({
        ...validBody,
        answers: { ...validBody.answers, biggestBottleneck: 'x'.repeat(5_000) },
      }),
    )

    expect(res.status).toBe(422)
    expect(mocks.messagesCreate).not.toHaveBeenCalled()
  })

  it('rejects submissions missing required interview answers', async () => {
    const { POST } = await loadRoute()
    const res = await POST(request({ ...validBody, answers: { industry: 'Retail' } }))

    expect(res.status).toBe(422)
    expect(mocks.messagesCreate).not.toHaveBeenCalled()
  })

  it('rate limits repeated submissions from one client', async () => {
    const { POST } = await loadRoute()
    const statuses: number[] = []
    for (let i = 0; i < 8; i++) {
      statuses.push((await POST(request(validBody, '198.51.100.7'))).status)
    }

    expect(statuses.filter((s) => s === 200)).toHaveLength(5)
    expect(statuses.slice(5)).toEqual([429, 429, 429])
    expect(mocks.messagesCreate).toHaveBeenCalledTimes(5)

    const otherClient = await POST(request(validBody, '198.51.100.8'))
    expect(otherClient.status).toBe(200)
  })

  it('stops calling Claude once the site-wide hourly cap is reached', async () => {
    mocks.payloadCount.mockResolvedValue({ totalDocs: 50 })
    const { POST } = await loadRoute()
    const res = await POST(request(validBody))

    expect(res.status).toBe(429)
    expect(mocks.payloadCreate).not.toHaveBeenCalled()
    expect(mocks.messagesCreate).not.toHaveBeenCalled()
  })
})
