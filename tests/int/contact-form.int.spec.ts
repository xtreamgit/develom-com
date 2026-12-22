import { createElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ContactForm from '@/components/contact/ContactForm'
import ResultsView from '@/components/interview/ResultsView'

const failure =
  "We couldn't send your message. Please try again, or email us at contact@agents.develom.com."

describe('ContactForm', () => {
  afterEach(() => {
    cleanup()
    sessionStorage.clear()
    vi.unstubAllGlobals()
  })

  it('prefills the contact form once without putting interview details in the URL', () => {
    const name = 'Synthetic Visitor'
    const email = 'synthetic@example.test'
    const { unmount } = render(
      createElement(ResultsView, {
        name,
        email,
        recommendation: {
          summary: '',
          solutions: [],
          implementationPath: '',
          risks: [],
          nextStep: '',
        },
      }),
    )
    const contact = screen.getByRole('link', { name: 'Schedule a strategy call' })
    expect(contact.getAttribute('href')).toBe('/contact')
    contact.addEventListener('click', (event) => event.preventDefault())
    fireEvent.click(contact)
    unmount()

    const form = render(createElement(ContactForm))
    expect(screen.getByDisplayValue(name)).toBeTruthy()
    expect(screen.getByDisplayValue(email)).toBeTruthy()
    form.unmount()
    render(createElement(ContactForm))
    expect(screen.queryByDisplayValue(email)).toBeNull()
  })

  it('shows the server message when delivery fails', async () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(new Response(JSON.stringify({ message: failure }), { status: 503 })),
    )

    const { container } = render(createElement(ContactForm))
    fireEvent.submit(container.querySelector('form')!)

    expect(await screen.findByText(failure)).toBeTruthy()
    expect(screen.queryByText(/Message sent/)).toBeNull()
    expect(gtag).not.toHaveBeenCalled()
  })

  it('reports a lead with no submitted fields after the API confirms success', async () => {
    const gtag = vi.fn()
    const fetch = vi.fn().mockResolvedValue(Response.json({ ok: true }))
    vi.stubGlobal('gtag', gtag)
    vi.stubGlobal('fetch', fetch)

    const { container } = render(createElement(ContactForm))
    fireEvent.change(screen.getByLabelText(/work email/i), {
      target: { value: 'synthetic@example.test' },
    })
    fireEvent.submit(container.querySelector('form')!)

    expect(await screen.findByText(/Message sent/)).toBeTruthy()
    expect(fetch.mock.calls[0][0]).toBe('/api/contact')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      email: 'synthetic@example.test',
      intent: 'discovery-call',
    })
    expect(gtag).toHaveBeenCalledExactlyOnceWith('event', 'generate_lead', {
      form_name: 'contact',
      page_location: `${window.location.origin}/contact`,
      page_referrer: '',
    })
  })
})
