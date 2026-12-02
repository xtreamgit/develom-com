import { describe, expect, it } from 'vitest'
import type { PayloadRequest } from 'payload'
import { Interviews } from '@/collections/Interviews'

const create = Interviews.access?.create as (args: { req: PayloadRequest }) => boolean

describe('Interviews collection access', () => {
  it('blocks anonymous creates through the REST and GraphQL APIs', () => {
    expect(create({ req: { user: null } as PayloadRequest })).toBe(false)
  })

  it('allows signed-in admins to create interviews', () => {
    expect(create({ req: { user: { id: 1 } } as unknown as PayloadRequest })).toBe(true)
  })
})
