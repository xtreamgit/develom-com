// @vitest-environment node
import { expect, it, vi } from 'vitest'

import sitemap from '@/app/sitemap'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({
  getPayload: async () => ({ find: async () => ({ docs: [] }) }),
}))

it('includes the Resources landing page and all three public resource pages in the sitemap', async () => {
  const resourceUrls = (await sitemap())
    .map(({ url }) => url)
    .filter((url) => /^https:\/\/develom\.com\/resources(?:\/|$)/.test(url))

  expect(resourceUrls.sort()).toEqual([
    'https://develom.com/resources',
    'https://develom.com/resources/agentic-ai-tools',
    'https://develom.com/resources/ai-governance-guide',
    'https://develom.com/resources/discovery',
  ])
})
