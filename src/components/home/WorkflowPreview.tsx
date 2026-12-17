'use client'

import { useEffect, useId, useState } from 'react'
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  DocumentTextIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline'

const workflows = [
  {
    id: 'invoice',
    label: 'Invoices',
    industry: 'Finance operations',
    title: 'Invoice approval',
    context: 'The agent checks an incoming invoice before payment.',
    reference: 'INV-DEMO-042',
    status: 'Approval required',
    decision: 'The agent requests approval',
    explanation: 'The amount is over your policy limit. A person must approve payment.',
    action: 'Release invoice for payment',
    facts: [
      { label: 'Invoice amount', value: '$12,400' },
      { label: 'Automatic approval limit', value: '$10,000' },
    ],
    reviewer: 'Finance controller',
    auditExplanation: 'A reviewer can trace the match, policy check, and approval request.',
    events: [
      { time: '09:41:02', title: 'Invoice matched', detail: 'Purchase order + receipt verified' },
      { time: '09:41:03', title: 'Policy checked', detail: 'Amount exceeds approval limit' },
      { time: '09:41:04', title: 'Approval requested', detail: 'Routed to Finance controller' },
    ],
    hold: 'On hold. No payment or ERP write until human approval.',
  },
  {
    id: 'claim',
    label: 'Claims',
    industry: 'Insurance operations',
    title: 'Claim document review',
    context: 'The agent checks a claim for missing documents.',
    reference: 'CLM-DEMO-018',
    status: 'Review required',
    decision: 'The agent spots the missing evidence',
    explanation: 'Proof of loss is missing. It drafts a request for a person to approve.',
    action: 'Request missing claim evidence',
    facts: [
      { label: 'Required document', value: 'Proof of loss' },
      { label: 'Document check', value: 'Not on file' },
    ],
    reviewer: 'Claims reviewer',
    auditExplanation:
      'The file check, missing document, and draft request are recorded for review.',
    events: [
      { time: '10:12:01', title: 'Claim file checked', detail: 'Claim form received' },
      { time: '10:12:02', title: 'Missing evidence flagged', detail: 'Proof of loss not on file' },
      { time: '10:12:03', title: 'Document request drafted', detail: 'Routed to Claims reviewer' },
    ],
    hold: 'Draft only. No request sent or claim decision made.',
  },
  {
    id: 'referral',
    label: 'Referrals',
    industry: 'Healthcare operations',
    title: 'Referral intake',
    context: 'The agent checks a referral before submission.',
    reference: 'REF-DEMO-006',
    status: 'Consent required',
    decision: 'The agent checks intake requirements',
    explanation: 'Consent is missing. It prepares a follow-up for the intake coordinator.',
    action: 'Request signed consent',
    facts: [
      { label: 'Required document', value: 'Signed consent' },
      { label: 'Consent check', value: 'Not on file' },
    ],
    reviewer: 'Intake coordinator',
    auditExplanation:
      'Receipt, the consent check, and the staff handoff stay visible in the trail.',
    events: [
      { time: '11:05:01', title: 'Referral received', detail: 'Intake checklist started' },
      { time: '11:05:02', title: 'Consent gap flagged', detail: 'Signed consent not on file' },
      { time: '11:05:03', title: 'Follow-up prepared', detail: 'Routed to Intake coordinator' },
    ],
    hold: 'On hold. No referral submitted or clinical decision made.',
  },
]

function AgentCallout({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="relative mb-5 rounded-lg border border-[#BDD5EE] bg-[#EDF5FC] px-3 py-2.5">
      <p className="text-[13px] font-bold leading-5 text-brand">{title}</p>
      <p className="mt-0.5 text-xs leading-5 text-[#4A6585]">{detail}</p>
      <ArrowDownIcon
        aria-hidden="true"
        className="absolute -bottom-5 left-4 h-5 w-5 text-brand-medium"
      />
    </div>
  )
}

export default function WorkflowPreview() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isInteractive, setIsInteractive] = useState(false)
  const id = useId()
  const workflow = workflows[activeIndex]
  const slideId = `${id}-slide`
  const headingId = `${id}-heading`
  useEffect(() => {
    setIsInteractive(true)
  }, [])

  const controlClass =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#BDD5EE] bg-white text-brand transition-colors enabled:hover:bg-ground disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-medium focus-visible:ring-offset-2'

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby={headingId}
      className="w-full text-[#0D1B2A]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-lg font-bold">
          See an agent at work
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous workflow example"
            disabled={!isInteractive}
            aria-controls={slideId}
            onClick={() =>
              setActiveIndex((index) => (index + workflows.length - 1) % workflows.length)
            }
            className={controlClass}
          >
            <ArrowLeftIcon aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next workflow example"
            disabled={!isInteractive}
            aria-controls={slideId}
            onClick={() => setActiveIndex((index) => (index + 1) % workflows.length)}
            className={controlClass}
          >
            <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-2" role="group" aria-label="Choose a workflow example">
        {workflows.map((item, index) => (
          <button
            key={item.id}
            type="button"
            disabled={!isInteractive}
            aria-pressed={index === activeIndex}
            aria-controls={slideId}
            onClick={() => setActiveIndex(index)}
            className={`min-h-11 flex-1 rounded-lg border px-2 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-medium focus-visible:ring-offset-2 ${index === activeIndex ? 'border-brand bg-brand text-white' : 'border-[#BDD5EE] bg-white text-[#4A6585] enabled:hover:bg-ground'}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Example {activeIndex + 1} of {workflows.length}: {workflow.title}
      </p>

      <div
        id={slideId}
        role="group"
        aria-roledescription="slide"
        aria-label={`${activeIndex + 1} of ${workflows.length}`}
      >
        <figure className="mt-4">
          <div className="overflow-hidden rounded-lg border border-[#BDD5EE] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <DocumentTextIcon
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-brand-medium"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4A6585]">
                    {workflow.industry}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold">{workflow.title}</h3>
                </div>
              </div>
              <p className="font-mono text-[11px] text-[#4A6585]">{workflow.reference}</p>
              <p className="w-full text-sm leading-6 text-[#4A6585]">{workflow.context}</p>
            </div>

            <div className="px-4 py-4 sm:px-5">
              <AgentCallout title={workflow.decision} detail={workflow.explanation} />
              <div className="rounded-sm border border-[#E2E8F0] p-3">
                <p className="inline-block rounded-sm bg-[#FFF4DA] px-2 py-0.5 text-xs font-semibold text-[#805300]">
                  {workflow.status}
                </p>
                <p className="mt-2 text-xs text-[#4A6585]">Proposed action</p>
                <p className="mt-0.5 text-sm font-semibold">{workflow.action}</p>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#E2E8F0] pt-3">
                  {workflow.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-xs leading-5 text-[#4A6585]">{fact.label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold tabular-nums">{fact.value}</dd>
                    </div>
                  ))}
                  <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <dt className="text-xs text-[#4A6585]">Assigned reviewer</dt>
                    <dd className="text-sm font-semibold">{workflow.reviewer}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4">
                <AgentCallout
                  title="The agent records what happened"
                  detail={workflow.auditExplanation}
                />
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4A6585]">
                    Audit trail
                  </h4>
                  <p className="text-[11px] text-[#4A6585]">16 Dec 2026 · UTC</p>
                </div>
                <ol className="mt-2 space-y-2">
                  {workflow.events.map((event) => (
                    <li key={event.time} className="flex items-start gap-2">
                      <CheckIcon
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand-medium"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold leading-5">{event.title}</p>
                        <p className="text-xs leading-5 text-[#4A6585]">{event.detail}</p>
                      </div>
                      <time
                        dateTime={`2026-12-16T${event.time}Z`}
                        className="shrink-0 pt-0.5 font-mono text-[11px] tabular-nums text-[#4A6585]"
                      >
                        {event.time}
                      </time>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="flex items-start gap-2 border-t border-[#BDD5EE] bg-ground px-4 py-3 sm:px-5">
              <LockClosedIcon
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-medium"
              />
              <p className="text-xs font-medium leading-5 text-brand">{workflow.hold}</p>
            </div>
          </div>
          <figcaption className="mt-3 text-center text-xs leading-5 text-[#4A6585]">
            Illustrative workflows · Synthetic data, not customer records
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
