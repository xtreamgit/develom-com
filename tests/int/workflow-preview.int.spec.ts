import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import WorkflowPreview from '@/components/home/WorkflowPreview'

describe('WorkflowPreview', () => {
  afterEach(cleanup)

  it('renders a readable invoice with disabled controls before JavaScript loads', () => {
    const markup = renderToStaticMarkup(createElement(WorkflowPreview))
    const document = new DOMParser().parseFromString(markup, 'text/html')
    const buttons = [...document.querySelectorAll('button')]

    expect(document.body.textContent).toContain('Invoice approval')
    expect(document.body.textContent).toContain('The agent requests approval')
    expect(document.body.textContent).toContain('No payment or ERP write until human approval.')
    expect(buttons).toHaveLength(5)
    expect(buttons.every((button) => button.disabled)).toBe(true)
  })

  it('replaces the entire workflow when a different example is selected', () => {
    render(createElement(WorkflowPreview))
    fireEvent.click(screen.getByRole('button', { name: 'Claims' }))

    const slide = screen.getByRole('group', { name: '2 of 3' })
    expect(within(slide).getByRole('heading', { name: 'Claim document review' })).toBeTruthy()
    expect(within(slide).getByText('Proof of loss')).toBeTruthy()
    expect(within(slide).getByText('Claims reviewer')).toBeTruthy()
    expect(within(slide).getByText('Document request drafted')).toBeTruthy()
    expect(
      within(slide).getByText('Draft only. No request sent or claim decision made.'),
    ).toBeTruthy()
    expect(screen.queryByText('$12,400')).toBeNull()
    expect(screen.queryByText('Finance controller')).toBeNull()
    expect(screen.getByRole('button', { name: 'Claims' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Invoices' }).getAttribute('aria-pressed')).toBe(
      'false',
    )
    expect(screen.getByText('Example 2 of 3: Claim document review')).toBeTruthy()
  })

  it('wraps in both directions without moving focus away from the navigation', () => {
    render(createElement(WorkflowPreview))
    const previous = screen.getByRole('button', { name: 'Previous workflow example' })
    const next = screen.getByRole('button', { name: 'Next workflow example' })

    previous.focus()
    fireEvent.click(previous)
    expect(screen.getByRole('heading', { name: 'Referral intake' })).toBeTruthy()
    expect(document.activeElement).toBe(previous)

    next.focus()
    fireEvent.click(next)
    expect(screen.getByRole('heading', { name: 'Invoice approval' })).toBeTruthy()
    expect(document.activeElement).toBe(next)
    fireEvent.click(next)
    fireEvent.click(next)
    fireEvent.click(next)
    expect(screen.getByRole('heading', { name: 'Invoice approval' })).toBeTruthy()
  })

  it('keeps controls associated with their own slide when rendered more than once', () => {
    render(
      createElement('div', null, createElement(WorkflowPreview), createElement(WorkflowPreview)),
    )
    const nextButtons = screen.getAllByRole('button', { name: 'Next workflow example' })
    const slideIds = nextButtons.map((button) => button.getAttribute('aria-controls'))

    expect(slideIds[0]).not.toBe(slideIds[1])
    for (const slideId of slideIds) {
      expect(document.getElementById(slideId!)).toBeTruthy()
    }
    fireEvent.click(nextButtons[0])
    expect(screen.getByRole('heading', { name: 'Claim document review' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Invoice approval' })).toBeTruthy()
  })
})
