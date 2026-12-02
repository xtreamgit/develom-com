import { createElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ContactForm from '@/components/contact/ContactForm'

const failure =
  "We couldn't send your message. Please try again, or email us at contact@agents.develom.com."

describe('ContactForm', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the server message when delivery fails', async () => {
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
  })
})
