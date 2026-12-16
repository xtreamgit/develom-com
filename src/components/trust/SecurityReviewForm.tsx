'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'

const inputClass =
  'mt-2 w-full rounded border border-brand/25 bg-white px-3 py-3 text-[15px] text-text placeholder:text-muted focus:border-blue focus:outline-2 focus:outline-offset-2 focus:outline-blue'

export default function SecurityReviewForm() {
  const [state, setState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'submitting') return
    const data = new FormData(event.currentTarget)
    setState('submitting')
    setError('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          company: data.get('company'),
          service: 'Security review',
          message: `Security documentation / NDA inquiry\n\n${data.get('message') || 'Please contact me to discuss security documentation and review requirements.'}`,
        }),
      })

      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw new Error(
          typeof body?.message === 'string'
            ? body.message
            : 'Your request could not be sent. Please try again.',
        )
      }

      setState('success')
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Your request could not be sent. Please try again.',
      )
      setState('error')
    }
  }

  if (state === 'success') {
    return (
      <div role="status" className="py-6">
        <p className="text-[12px] font-semibold uppercase tracking-widest text-brand-medium">
          Request received
        </p>
        <h3 className="mt-4 text-[26px] font-bold leading-tight text-brand-900">
          Let’s review the details.
        </h3>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Your request has been sent. We’ll follow up by email to discuss your review, available
          documentation, and any NDA requirements.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="mt-6 min-h-11 text-[14px] font-semibold text-brand-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
        >
          Send another request
        </button>
      </div>
    )
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      aria-label="Security review request"
      className="space-y-5"
    >
      <noscript>
        <p className="text-[14px] leading-relaxed text-muted">
          JavaScript is required to send this form. You can instead request a security review by{' '}
          <a href="mailto:contact@agents.develom.com" className="text-brand-medium underline">
            emailing Develom
          </a>
          .
        </p>
      </noscript>
      <p className="text-[13px] text-muted">Fields marked * are required.</p>
      <div>
        <label htmlFor="security-name" className="text-[14px] font-semibold text-brand-900">
          Full name *
        </label>
        <input
          id="security-name"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={200}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="security-email" className="text-[14px] font-semibold text-brand-900">
          Work email *
        </label>
        <input
          id="security-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="security-company" className="text-[14px] font-semibold text-brand-900">
          Company *
        </label>
        <input
          id="security-company"
          name="company"
          autoComplete="organization"
          required
          maxLength={200}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="security-message" className="text-[14px] font-semibold text-brand-900">
          What does your team need to review?{' '}
          <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="security-message"
          name="message"
          rows={4}
          maxLength={5000}
          aria-describedby="security-data-note"
          placeholder="Your workflow, required agreements, or security questionnaire topics…"
          className={`${inputClass} min-h-28 resize-y`}
        />
        <p id="security-data-note" className="mt-2 text-[12px] leading-relaxed text-muted">
          Do not include credentials, patient data, or other confidential information.
        </p>
      </div>
      {state === 'error' && (
        <p
          role="alert"
          className="rounded border border-red-200 bg-red-50 p-3 text-[14px] text-red-800"
        >
          {error}
        </p>
      )}
      <p className="text-[12px] leading-relaxed text-muted">
        We use these details to respond to your request. See our{' '}
        <Link
          href="/privacy-policy"
          className="text-brand-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Privacy Policy
        </Link>
        . Documentation availability and NDA terms are confirmed separately.
      </p>
      <button
        type="submit"
        disabled={state === 'submitting'}
        className="min-h-12 w-full rounded bg-blue px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue disabled:cursor-wait disabled:opacity-60"
      >
        {state === 'submitting' ? 'Sending request…' : 'Request security documentation'}
      </button>
    </form>
  )
}
