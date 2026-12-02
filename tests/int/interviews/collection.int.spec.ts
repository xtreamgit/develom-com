import { describe, expect, it } from 'vitest'
import type { PayloadRequest } from 'payload'
import { Interviews } from '@/collections/Interviews'

const create = Interviews.access?.create as (args: { req: PayloadRequest }) => boolean
const emailField = Interviews.fields.find((field) => 'name' in field && field.name === 'email')
const validateEmail = (emailField as { validate: (value: string) => true | string }).validate

describe('Interviews collection access', () => {
  it('blocks anonymous creates through the REST and GraphQL APIs', () => {
    expect(create({ req: { user: null } as PayloadRequest })).toBe(false)
  })

  it('allows signed-in admins to create interviews', () => {
    expect(create({ req: { user: { id: 1 } } as unknown as PayloadRequest })).toBe(true)
  })

  it('accepts valid work emails, including punycode TLDs, and rejects malformed ones', () => {
    expect(validateEmail('jane@example.com')).toBe(true)
    expect(validateEmail('jane@example.xn--p1ai')).toBe(true)
    expect(validateEmail('not-an-email')).toBe('Please enter a valid email address.')
    expect(validateEmail('jane@example..com')).toBe('Please enter a valid email address.')
    expect(validateEmail('jane@example.c')).toBe('Please enter a valid email address.')
  })
})
