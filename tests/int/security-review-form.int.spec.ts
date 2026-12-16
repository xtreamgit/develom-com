import { createElement } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import SecurityReviewForm from '@/components/trust/SecurityReviewForm'

function fillRequest() {
  fireEvent.change(screen.getByLabelText('Full name *'), { target: { value: 'Taylor Reviewer' } })
  fireEvent.change(screen.getByLabelText('Work email *'), {
    target: { value: 'taylor@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Company *'), { target: { value: 'Example Co' } })
}

describe('SecurityReviewForm', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('never falls back to putting contact details in the URL before hydration', () => {
    render(createElement(SecurityReviewForm))
    expect(screen.getByRole('form').getAttribute('method')).toBe('post')
  })

  it('routes a documentation request to the contact handler with useful context', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true })))
    vi.stubGlobal('fetch', fetch)
    render(createElement(SecurityReviewForm))
    fillRequest()
    fireEvent.change(screen.getByLabelText(/What does your team need/), {
      target: { value: 'Please review our HIPAA questionnaire and NDA.' },
    })
    fireEvent.submit(screen.getByRole('form', { name: 'Security review request' }))

    expect(await screen.findByRole('status')).toBeTruthy()
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('/api/contact')
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({
      name: 'Taylor Reviewer',
      email: 'taylor@example.com',
      company: 'Example Co',
      service: 'Security review',
      message:
        'Security documentation / NDA inquiry\n\nPlease review our HIPAA questionnaire and NDA.',
    })
  })

  it('provides a useful message when the optional review notes are empty', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{}'))
    vi.stubGlobal('fetch', fetch)
    render(createElement(SecurityReviewForm))
    fillRequest()
    fireEvent.submit(screen.getByRole('form'))

    await screen.findByRole('status')
    expect(JSON.parse(fetch.mock.calls[0][1].body).message).toContain(
      'Please contact me to discuss security documentation and review requirements.',
    )
  })

  it('keeps entered details and allows retry when delivery fails', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Delivery unavailable. Please retry.' }), {
          status: 503,
        }),
      )
      .mockResolvedValueOnce(new Response('{}'))
    vi.stubGlobal('fetch', fetch)
    render(createElement(SecurityReviewForm))
    fillRequest()
    fireEvent.submit(screen.getByRole('form'))

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Delivery unavailable. Please retry.',
    )
    expect((screen.getByLabelText('Company *') as HTMLInputElement).value).toBe('Example Co')
    expect(screen.queryByRole('status')).toBeNull()
    fireEvent.submit(screen.getByRole('form'))
    await screen.findByRole('status')
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('recovers from a network error without reporting success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network unavailable')))
    render(createElement(SecurityReviewForm))
    fillRequest()
    fireEvent.submit(screen.getByRole('form'))

    expect((await screen.findByRole('alert')).textContent).toBe('Network unavailable')
    await waitFor(() =>
      expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(false),
    )
    expect(screen.queryByRole('status')).toBeNull()
  })
})
