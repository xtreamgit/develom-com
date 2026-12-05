// @vitest-environment node
import { createServer, type Server } from 'node:net'
import type { AddressInfo } from 'node:net'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

describe('Payload email adapter', () => {
  let smtp: Server
  let connections = 0

  beforeAll(async () => {
    smtp = createServer((socket) => {
      connections++
      socket.end('421 test server\r\n')
    })
    await new Promise<void>((resolve) => smtp.listen(0, '127.0.0.1', resolve))
    vi.stubEnv('SMTP_HOST', '127.0.0.1')
    vi.stubEnv('SMTP_PORT', String((smtp.address() as AddressInfo).port))
    vi.stubEnv('SMTP_USER', 'user@develom.test')
    vi.stubEnv('SMTP_PASS', 'pass')
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    smtp.close()
  })

  it('does not connect to SMTP when Payload starts', async () => {
    const { default: config } = await import('@/payload.config')
    await getPayload({ config: await config })
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(connections).toBe(0)
  })
})
