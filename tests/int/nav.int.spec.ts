import { cleanup, fireEvent, render, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import Nav from '@/components/Nav'
import { getNavigation } from '@/lib/getGlobals'

vi.mock('@/lib/getGlobals', () => ({ getNavigation: vi.fn() }))

afterEach(cleanup)

async function renderIndustriesMenu() {
  const { getByRole } = render(await Nav())
  fireEvent.mouseEnter(getByRole('button', { name: 'Industries' }))
  return within(getByRole('menu'))
    .getAllByRole('menuitem')
    .map((link) => ({
      label: link.textContent,
      link: link.getAttribute('href'),
    }))
}

const nonprofit = { label: 'Nonprofit', link: '/industries/nonprofit' }
const oilGas = { label: 'Oil & Gas', link: '/industries/oil-gas' }

it('adds the nonprofit link without replacing or duplicating configured links', async () => {
  const customOilGas = { ...oilGas, label: 'Energy' }
  const customIndustry = { label: 'Healthcare', link: '/industries/healthcare' }
  vi.mocked(getNavigation).mockResolvedValueOnce({
    id: 1,
    mainNav: [
      {
        label: 'Industries',
        link: oilGas.link,
        children: [customOilGas, customIndustry],
      },
    ],
  })

  expect(await renderIndustriesMenu()).toEqual([customOilGas, customIndustry, nonprofit])
})

it('backfills an existing Industries item with no children', async () => {
  vi.mocked(getNavigation).mockResolvedValueOnce({
    id: 1,
    mainNav: [{ label: 'Industries', link: oilGas.link, children: null }],
  })

  expect(await renderIndustriesMenu()).toEqual([nonprofit, oilGas])
})

it('includes the nonprofit link when the CMS lookup fails', async () => {
  vi.mocked(getNavigation).mockRejectedValueOnce(new Error('navigation unavailable'))

  expect(await renderIndustriesMenu()).toEqual([nonprofit, oilGas])
})

it('includes the pilot link alongside CMS-configured navigation', async () => {
  vi.mocked(getNavigation).mockResolvedValueOnce({
    id: 1,
    mainNav: [{ label: 'Solutions', link: '/solutions' }],
  })

  const { getAllByRole } = render(await Nav())
  expect(getAllByRole('link', { name: 'AI Pilot' })[0].getAttribute('href')).toBe('/pilot')
})
