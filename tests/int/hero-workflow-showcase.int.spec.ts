import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import HeroWorkflowShowcase from '@/components/home/HeroWorkflowShowcase'
import HomeHero from '@/components/home/HomeHero'

describe('HeroWorkflowShowcase', () => {
  afterEach(cleanup)

  it('renders a readable invoice workflow and four tabs in static SSR markup', () => {
    const markup = renderToStaticMarkup(createElement(HeroWorkflowShowcase))
    const doc = new DOMParser().parseFromString(markup, 'text/html')
    const tabs = [...doc.querySelectorAll('[role="tab"]')]

    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
      'Invoices',
      'Reports',
      'Automation',
      'Alerts',
    ])
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true')
    expect(doc.body.textContent).toContain('Invoice approval')
    expect(doc.body.textContent).toContain('$12,400')
    expect(doc.body.textContent).toContain('Agent requests human sign-off')
    expect(doc.body.textContent).toContain('Audit trail logged automatically')
  })

  it('switches across all four distinct use cases with on-image callouts', () => {
    render(createElement(HeroWorkflowShowcase))

    const expectedTabs = [
      {
        label: 'Invoices',
        title: 'Invoice approval',
        artifactText: '$12,400',
        artifactCallout: 'Agent requests human sign-off',
        trailCallout: 'Audit trail logged automatically',
      },
      {
        label: 'Reports',
        title: 'Compliance report',
        artifactText: 'Weekly controls summary',
        artifactCallout: 'Agent compiles a sourced report',
        trailCallout: 'Source provenance preserved',
      },
      {
        label: 'Automation',
        title: 'Support ticket routing',
        artifactText: 'TASK-DEMO-024',
        artifactCallout: 'Agent routes the request end to end',
        trailCallout: 'Execution log recorded on the run',
      },
      {
        label: 'Alerts',
        title: 'Service health alert',
        artifactText: '4.8%',
        artifactCallout: 'Agent turns noisy signals into 1 alert',
        trailCallout: 'Alert timeline explains why it fired',
      },
    ]

    for (const item of expectedTabs) {
      const tab = screen.getByRole('tab', { name: item.label })
      fireEvent.click(tab)

      expect(tab.getAttribute('aria-selected')).toBe('true')
      const panel = screen.getByRole('tabpanel')
      expect(panel.textContent).toContain(item.title)
      expect(panel.textContent).toContain(item.artifactText)
      expect(panel.textContent).toContain(item.artifactCallout)
      expect(panel.textContent).toContain(item.trailCallout)
    }
  })

  it('supports keyboard navigation with ArrowRight, ArrowLeft, Home, and End', () => {
    render(createElement(HeroWorkflowShowcase))

    const invoicesTab = screen.getByRole('tab', { name: 'Invoices' })
    const reportsTab = screen.getByRole('tab', { name: 'Reports' })
    const alertsTab = screen.getByRole('tab', { name: 'Alerts' })

    invoicesTab.focus()
    fireEvent.keyDown(invoicesTab, { key: 'ArrowRight' })
    expect(reportsTab.getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(reportsTab)

    fireEvent.keyDown(reportsTab, { key: 'End' })
    expect(alertsTab.getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(alertsTab)

    fireEvent.keyDown(alertsTab, { key: 'ArrowRight' })
    expect(invoicesTab.getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(invoicesTab)

    fireEvent.keyDown(invoicesTab, { key: 'ArrowLeft' })
    expect(alertsTab.getAttribute('aria-selected')).toBe('true')

    fireEvent.keyDown(alertsTab, { key: 'Home' })
    expect(invoicesTab.getAttribute('aria-selected')).toBe('true')

    const tablist = screen.getByRole('tablist')
    const panel = screen.getByRole('tabpanel')
    expect(panel.getAttribute('tabindex')).toBe('0')
    expect(tablist.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('HomeHero', () => {
  afterEach(cleanup)

  it('preserves headline, tagline, and primary/secondary CTA links', () => {
    render(createElement(HomeHero))

    expect(
      screen.getByRole('heading', { level: 1, name: /AI Agent Orchestration & Governance/i }),
    ).toBeTruthy()
    expect(
      screen.getByText(
        /Others hand you the AI\. We run the whole job — and we answer for the results\./i,
      ),
    ).toBeTruthy()

    const primaryCta = screen.getByRole('link', { name: 'Talk to an Expert' })
    const secondaryCta = screen.getByRole('link', { name: 'See How It Works' })
    expect(primaryCta.getAttribute('href')).toBe('/contact')
    expect(secondaryCta.getAttribute('href')).toBe('/services')
  })
})
