import { cleanup, render, within } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import BlogPostPage, { generateMetadata } from '@/app/(site)/blog/[slug]/page'
import FinancialServicesPage from '@/app/(site)/industries/financial-services/page'
import HealthcarePage from '@/app/(site)/industries/healthcare/page'
import InsurancePage from '@/app/(site)/industries/insurance/page'
import LegalPage from '@/app/(site)/industries/legal/page'
import NonprofitPage, {
  metadata as nonprofitMetadata,
} from '@/app/(site)/industries/nonprofit/page'
import OilGasPage from '@/app/(site)/industries/oil-gas/page'

const find = vi.hoisted(() => vi.fn())

vi.mock('next/cache', () => ({ unstable_noStore: vi.fn() }))
vi.mock('@payload-config', () => ({ default: Promise.resolve({}) }))
vi.mock('payload', () => ({ getPayload: vi.fn().mockResolvedValue({ find }) }))

afterEach(cleanup)

describe('industry FAQ schema', () => {
  it.each([HealthcarePage, FinancialServicesPage, InsurancePage, LegalPage, OilGasPage])(
    'matches the visible questions and answers on $name',
    (Page) => {
      const { getByRole } = render(createElement(Page))
      const section = getByRole('region', { name: 'Frequently Asked Questions' })
      const schema = JSON.parse(
        section.querySelector('script[type="application/ld+json"]')!.textContent!,
      )

      expect(schema['@type']).toBe('FAQPage')
      expect(schema.mainEntity).toHaveLength(4)
      for (const { name, acceptedAnswer } of schema.mainEntity) {
        expect(within(section).getByRole('heading', { level: 3, name }).textContent).toBe(name)
        expect(within(section).getByText(acceptedAnswer.text, { selector: 'p' }).textContent).toBe(
          acceptedAnswer.text,
        )
      }
    },
  )

  it('renders the nonprofit worked example, pilot link and matching Service and FAQ schema', () => {
    const { getByRole, getAllByRole, getAllByText, container } = render(
      createElement(NonprofitPage),
    )
    const schemas = Array.from(
      container.querySelectorAll('script[type="application/ld+json"]'),
    ).map((script) => JSON.parse(script.textContent!))
    const canonical = 'https://develom.com/industries/nonprofit'
    const service = schemas.find((schema) => schema['@type'] === 'Service')
    expect(nonprofitMetadata.alternates?.canonical).toBe(canonical)
    expect(service.url).toBe(canonical)
    expect(getByRole('heading', { level: 1, name: service.name })).toBeTruthy()
    expect(getAllByText(service.description)).toHaveLength(1)

    const example = getByRole('region', { name: 'From grant award to funder report' })
    expect(within(example).getAllByRole('listitem')).toHaveLength(5)
    expect(
      within(example).getByRole('link', { name: 'IRS Form 990 guidance' }).getAttribute('href'),
    ).toBe('https://www.irs.gov/forms-pubs/about-form-990')
    const pilotLinks = getAllByRole('link', { name: 'Scope a reporting pilot' })
    expect(pilotLinks).toHaveLength(3)
    for (const link of pilotLinks) expect(link.getAttribute('href')).toBe('/contact')

    const section = getByRole('region', { name: 'Frequently Asked Questions' })
    const faq = schemas.find((schema) => schema['@type'] === 'FAQPage')
    expect(faq.mainEntity).toHaveLength(6)
    for (const { name, acceptedAnswer } of faq.mainEntity) {
      expect(within(section).getByRole('heading', { level: 3, name }).textContent).toBe(name)
      expect(within(section).getByText(acceptedAnswer.text, { selector: 'p' }).textContent).toBe(
        acceptedAnswer.text,
      )
    }
  })
})

describe('blog sharing metadata and author schema', () => {
  const params = Promise.resolve({ slug: 'example' })

  beforeEach(() => {
    find.mockReset()
  })

  it.each([
    { author: 'Hector DeJesus', name: 'Hector DeJesus', type: 'Person' },
    { author: undefined, name: 'Develom', type: 'Organization' },
  ])('matches the visible byline for $type credits', async ({ author, name, type }) => {
    find.mockResolvedValue({ docs: [{ title: 'Example', createdBy: { name: author } }] })

    const metadata = await generateMetadata({ params })
    expect(metadata.openGraph?.images).toEqual([expect.objectContaining({ url: '/og-home.png' })])
    expect(metadata.twitter?.images).toEqual(['/og-home.png'])

    const { container, getByText } = render(await BlogPostPage({ params }))
    const schema = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )

    expect(getByText(name).textContent).toBe(name)
    expect(schema.author).toMatchObject({ '@type': type, name })
    expect(schema.publisher.logo.url).toBe('https://develom.com/develom_logo.svg')
  })

  it('returns no article metadata for a missing post or failed lookup', async () => {
    find.mockResolvedValueOnce({ docs: [] }).mockRejectedValueOnce(new Error('lookup failed'))

    await expect(generateMetadata({ params })).resolves.toEqual({})
    await expect(generateMetadata({ params })).resolves.toEqual({})
  })
})
