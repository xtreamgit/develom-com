'use client'

import { useState, type FormEvent } from 'react'

export default function PilotIntakeForm() {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || submitted) return
    const data = new FormData(event.currentTarget)
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          company: data.get('company'),
          source: 'client-pilot',
        }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        setError(
          typeof body?.message === 'string'
            ? body.message
            : 'Could not send your request. Please try again.',
        )
        return
      }
      setSubmitted(true)
    } catch {
      setError('Could not send your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal'

  return (
    <form
      method="post"
      aria-label="Pilot discovery request"
      onSubmit={handleSubmit}
      className="grid gap-4"
    >
      {submitted ? (
        <p role="status" className="text-white">
          Thanks for requesting a pilot. We’ll follow up by email to discuss your workflow.
        </p>
      ) : (
        <>
          <label className="text-sm font-medium text-white">
            Full name
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium text-white">
            Work email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium text-white">
            Organization
            <input
              name="company"
              autoComplete="organization"
              required
              maxLength={160}
              className={inputClass}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="justify-self-start rounded-lg bg-signal px-6 py-3 font-semibold text-dark-base transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Request a pilot'}
          </button>
        </>
      )}
    </form>
  )
}
