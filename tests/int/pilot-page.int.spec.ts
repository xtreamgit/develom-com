import { createElement } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import PilotPage from '@/app/(site)/pilot/page'
import PilotIntakeForm from '@/components/pilot/PilotIntakeForm'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function fillIntake() {
  const form = screen.getByRole('form', { name: 'Pilot discovery request' })
  fireEvent.change(within(form).getByLabelText('Full name'), { target: { value: 'Taylor Pilot' } })
  fireEvent.change(within(form).getByLabelText('Work email'), {
    target: { value: 'taylor@example.com' },
  })
  fireEvent.change(within(form).getByLabelText('Organization'), {
    target: { value: 'Example Organization' },
  })
  return form
}

it('links to the intake after outlining the pilot timeline', () => {
  render(createElement(PilotPage))

  expect(screen.getByRole('heading', { name: 'Six security boundaries' })).toBeTruthy()
  expect(within(screen.getByRole('table')).getAllByRole('rowheader')).toHaveLength(4)
  expect(screen.getByRole('link', { name: 'Request a pilot' }).getAttribute('href')).toBe(
    '#pilot-intake',
  )
  expect(screen.getByRole('form').closest('#pilot-intake')).toBeTruthy()
})

it('posts the contact details as a pilot lead and confirms success without a download', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ ok: true }))
  vi.stubGlobal('fetch', fetch)
  render(createElement(PilotIntakeForm))

  const form = fillIntake()
  expect(form.getAttribute('method')).toBe('post')
  fireEvent.submit(form)

  expect(await screen.findByRole('status')).toBeTruthy()
  const [url, options] = fetch.mock.calls[0]
  expect(url).toBe('/api/leads')
  expect(options.method).toBe('POST')
  expect(JSON.parse(options.body)).toEqual({
    name: 'Taylor Pilot',
    email: 'taylor@example.com',
    company: 'Example Organization',
    source: 'client-pilot',
  })
})

it('preserves fields after a failed request so the visitor can retry', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ message: 'Please try again.' }, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ ok: true }))
  vi.stubGlobal('fetch', fetch)
  render(createElement(PilotIntakeForm))

  const form = fillIntake()
  fireEvent.submit(form)

  expect((await screen.findByRole('alert')).textContent).toBe('Please try again.')
  expect((screen.getByLabelText('Organization') as HTMLInputElement).value).toBe(
    'Example Organization',
  )
  fireEvent.submit(form)

  expect(await screen.findByRole('status')).toBeTruthy()
  expect(fetch).toHaveBeenCalledTimes(2)
})

it('shows the invalid email response so the visitor can correct it', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ message: 'Please enter a valid email address.' }, { status: 400 }),
      ),
  )
  render(createElement(PilotIntakeForm))

  fireEvent.submit(fillIntake())

  expect((await screen.findByRole('alert')).textContent).toBe('Please enter a valid email address.')
})
