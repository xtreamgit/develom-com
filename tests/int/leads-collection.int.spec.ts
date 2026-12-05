import { describe, expect, it } from 'vitest'
import type { PayloadRequest } from 'payload'
import { Leads } from '@/collections/Leads'

const create = Leads.access?.create as (args: { req: PayloadRequest }) => boolean

describe('Leads collection access', () => {
  it('blocks anonymous creates through the REST and GraphQL APIs', () => {
    expect(create({ req: { user: null } as PayloadRequest })).toBe(false)
  })

  it('allows signed-in users to create leads', () => {
    expect(create({ req: { user: { id: 1 } } as unknown as PayloadRequest })).toBe(true)
  })
})
