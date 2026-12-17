'use client'

import { useEffect, useId, useState } from 'react'
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowPathIcon,
  BellAlertIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CheckIcon,
  DocumentCheckIcon,
  DocumentTextIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline'
import {
  AlertArtifact,
  AutomationArtifact,
  InvoiceArtifact,
  ReportArtifact,
} from './WorkflowArtifacts'

const workflows = [
  {
    id: 'invoice',
    label: 'Invoices',
    industry: 'Finance operations',
    title: 'Invoice approval',
    context: 'The agent checks an incoming invoice before payment.',
    reference: 'INV-DEMO-042',
    status: 'Approval required',
    statusClass: 'bg-[#FFF4DA] text-[#805300]',
    Icon: DocumentTextIcon,
    OutcomeIcon: LockClosedIcon,
    decision: 'The agent requests approval',
    explanation: 'The amount is over your policy limit. A person must approve payment.',
    artifact: <InvoiceArtifact />,
    activityTitle: 'The agent records what happened',
    activityLabel: 'Audit trail',
    auditExplanation: 'A reviewer can trace the match, policy check, and approval request.',
    events: [
      { time: '09:41:02', title: 'Invoice matched', detail: 'Purchase order + receipt verified' },
      { time: '09:41:03', title: 'Policy checked', detail: 'Amount exceeds approval limit' },
      { time: '09:41:04', title: 'Approval requested', detail: 'Routed to Finance controller' },
    ],
    outcome: 'On hold. No payment or ERP write until human approval.',
  },
  {
    id: 'report',
    label: 'Reports',
    industry: 'Compliance operations',
    title: 'Compliance report',
    context: 'The agent turns scattered evidence into a sourced weekly report.',
    reference: 'RPT-DEMO-012',
    status: 'Report prepared',
    statusClass: 'bg-[#E8F5F0] text-[#17624A]',
    Icon: ChartBarIcon,
    OutcomeIcon: DocumentCheckIcon,
    decision: 'The agent writes the report',
    explanation: 'It summarizes control checks, flags evidence gaps, and cites its sources.',
    artifact: <ReportArtifact />,
    activityTitle: 'The agent preserves the source trail',
    activityLabel: 'Report provenance',
    auditExplanation: 'Each finding stays tied to the records used to prepare it.',
    events: [
      {
        time: '10:12:01',
        title: 'Evidence collected',
        detail: 'Access export + evidence register',
      },
      { time: '10:12:02', title: 'Gaps identified', detail: '3 missing policy evidence records' },
      { time: '10:12:03', title: 'Report compiled', detail: 'Source references attached' },
    ],
    outcome: 'Ready for internal review. Not a certification or regulatory filing.',
  },
  {
    id: 'automation',
    label: 'Automation',
    industry: 'Service operations',
    title: 'Support ticket routing',
    context: 'The agent turns an incoming request into an assigned support ticket.',
    reference: 'RUN-DEMO-024',
    status: 'Automation completed',
    statusClass: 'bg-[#E8F5F0] text-[#17624A]',
    Icon: ArrowPathIcon,
    OutcomeIcon: CheckCircleIcon,
    decision: 'The agent routes the request',
    explanation: 'It classifies the request, creates a ticket, and assigns the right queue.',
    artifact: <AutomationArtifact />,
    activityTitle: 'The agent logs the completed actions',
    activityLabel: 'Execution log',
    auditExplanation: 'The ticket and routing rule stay linked to this run.',
    events: [
      { time: '11:05:01', title: 'Request classified', detail: 'Category: Account access' },
      { time: '11:05:02', title: 'Ticket created', detail: 'TASK-DEMO-024 recorded' },
      { time: '11:05:03', title: 'Queue assigned', detail: 'Identity support · rule ACCESS-01' },
    ],
    outcome: 'Routing completed within policy. No account permissions changed.',
  },
  {
    id: 'alert',
    label: 'Alerts',
    industry: 'Operational monitoring',
    title: 'Service health alert',
    context: 'The agent detects an error spike and notifies the on-call team.',
    reference: 'ALT-DEMO-008',
    status: 'Threshold crossed',
    statusClass: 'bg-[#FFF4DA] text-[#805300]',
    Icon: BellAlertIcon,
    OutcomeIcon: BellAlertIcon,
    decision: 'The agent turns signals into an alert',
    explanation: 'It checks the threshold, groups repeated signals, and notifies operations.',
    artifact: <AlertArtifact />,
    activityTitle: 'The agent explains why it alerted',
    activityLabel: 'Alert timeline',
    auditExplanation: 'The threshold breach and notification are recorded together.',
    events: [
      {
        time: '11:24:01',
        title: 'Threshold breach detected',
        detail: '4.8% error rate exceeds 2.0%',
      },
      {
        time: '11:24:02',
        title: 'Repeated signals grouped',
        detail: '8 signals linked to one incident',
      },
      { time: '11:24:03', title: 'On-call notified', detail: 'Operations alert delivered' },
    ],
    outcome: 'On-call notified. No production configuration changed.',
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
  const HeaderIcon = workflow.Icon
  const OutcomeIcon = workflow.OutcomeIcon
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

      <div
        className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
        role="group"
        aria-label="Choose a workflow example"
      >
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
                <HeaderIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-medium" />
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
                <p
                  className={`inline-block rounded-sm px-2 py-0.5 text-xs font-semibold ${workflow.statusClass}`}
                >
                  {workflow.status}
                </p>
                {workflow.artifact}
              </div>

              <div className="mt-4">
                <AgentCallout title={workflow.activityTitle} detail={workflow.auditExplanation} />
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4A6585]">
                    {workflow.activityLabel}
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
              <OutcomeIcon
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-medium"
              />
              <p className="text-xs font-medium leading-5 text-brand">{workflow.outcome}</p>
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
