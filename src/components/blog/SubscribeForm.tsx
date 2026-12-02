'use client'

import { useState } from 'react'

type FormState = 'idle' | 'submitting' | 'success' | 'error'

interface SubscribeFormProps {
  formClassName: string
  inputClassName: string
  buttonClassName: string
  statusClassName: string
  errorClassName: string
}

export default function SubscribeForm({
  formClassName,
  inputClassName,
  buttonClassName,
  statusClassName,
  errorClassName,
}: SubscribeFormProps) {
  const [state, setState] = useState<FormState>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setState('submitting')
    setError('')

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: new FormData(form).get('email') }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.message ?? 'Something went wrong. Please try again.')
      }

      setState('success')
      form.reset()
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  if (state === 'success') {
    return (
      <p className={statusClassName} role="status">
        Thanks — you&apos;re subscribed.
      </p>
    )
  }

  return (
    <form className={formClassName} method="post" onSubmit={handleSubmit}>
      <input
        className={inputClassName}
        type="email"
        name="email"
        placeholder="Your email address"
        aria-label="Email address"
        autoComplete="email"
        required
        disabled={state === 'submitting'}
      />
      <button className={buttonClassName} type="submit" disabled={state === 'submitting'}>
        {state === 'submitting' ? 'Subscribing…' : 'Subscribe'}
      </button>
      {state === 'error' && error && (
        <p className={errorClassName} role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
