import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

vi.mock('next/cache', () => ({
  unstable_noStore: vi.fn(),
}))

vi.mock('@payload-config', () => ({
  default: Promise.resolve({}),
}))

vi.mock('payload', () => ({
  getPayload: vi.fn().mockResolvedValue({
    find: vi.fn().mockResolvedValue({ docs: [] }),
  }),
}))

import BlogPage from '@/app/(site)/blog/page'

describe('BlogPage sidebar links', () => {
  it('does not render a broken /podcasts link', async () => {
    const element = await BlogPage({ searchParams: Promise.resolve({}) })
    const { container } = render(element)

    expect(container.querySelector('a[href="/podcasts"]')).toBeNull()
    expect(container.querySelector('form[action="/blog"]')).not.toBeNull()
  })
})
