'use client'

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import {
  ArrowPathIcon,
  BellAlertIcon,
  ChartBarIcon,
  CheckCircleIcon,
  DocumentCheckIcon,
  DocumentTextIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline'
import {
  AlertArtifact,
  AutomationArtifact,
  InvoiceArtifact,
  ReportArtifact,
} from './HeroWorkflowArtifacts'

interface WorkflowEvent {
  time: string
  title: string
  detail: string
}

interface WorkflowExample {
  id: string
  tabLabel: string
  category: string
  title: string
  reference: string
  status: string
  statusClass: string
  Icon: typeof DocumentTextIcon
  OutcomeIcon: typeof LockClosedIcon
  artifactCallout: {
    label: string
    detail: string
  }
  artifact: ReactNode
  trailCallout: {
    label: string
    detail: string
  }
  trailHeading: string
  events: WorkflowEvent[]
  outcome: string
}

const WORKFLOWS: WorkflowExample[] = [
  {
    id: 'invoices',
    tabLabel: 'Invoices',
    category: 'Finance operations',
    title: 'Invoice approval',
    reference: 'INV-DEMO-042',
    status: 'Approval required',
    statusClass: 'bg-[#FFF3D6] text-[#805300] ring-1 ring-[#F2D59B]',
    Icon: DocumentTextIcon,
    OutcomeIcon: LockClosedIcon,
    artifactCallout: {
      label: 'Agent requests human sign-off',
      detail: 'Amount exceeds the $10,000 policy limit, so payment stays paused.',
    },
    artifact: <InvoiceArtifact />,
    trailCallout: {
      label: 'Audit trail logged automatically',
      detail: 'Reviewer traces the PO match, policy check, and escalation.',
    },
    trailHeading: 'Audit trail',
    events: [
      { time: '09:41:02', title: 'Invoice matched', detail: 'Purchase order + receipt verified' },
      { time: '09:41:03', title: 'Policy checked', detail: 'Amount exceeds $10,000 limit' },
      { time: '09:41:04', title: 'Approval requested', detail: 'Routed to Finance controller' },
    ],
    outcome: 'On hold. No payment or ERP write until human approval.',
  },
  {
    id: 'reports',
    tabLabel: 'Reports',
    category: 'Compliance operations',
    title: 'Compliance report',
    reference: 'RPT-DEMO-012',
    status: 'Report prepared',
    statusClass: 'bg-[#E5F6EF] text-[#17624A] ring-1 ring-[#B8E3D0]',
    Icon: ChartBarIcon,
    OutcomeIcon: DocumentCheckIcon,
    artifactCallout: {
      label: 'Agent compiles a sourced report',
      detail: 'Summarizes 24 control checks, flags 3 gaps, and cites source exports.',
    },
    artifact: <ReportArtifact />,
    trailCallout: {
      label: 'Source provenance preserved',
      detail: 'Every finding remains tied to the underlying records used.',
    },
    trailHeading: 'Report provenance',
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
    tabLabel: 'Automation',
    category: 'Service operations',
    title: 'Support ticket routing',
    reference: 'RUN-DEMO-024',
    status: 'Automation completed',
    statusClass: 'bg-[#E5F6EF] text-[#17624A] ring-1 ring-[#B8E3D0]',
    Icon: ArrowPathIcon,
    OutcomeIcon: CheckCircleIcon,
    artifactCallout: {
      label: 'Agent routes the request end to end',
      detail: 'Classifies the ticket, logs the record, and assigns the queue.',
    },
    artifact: <AutomationArtifact />,
    trailCallout: {
      label: 'Execution log recorded on the run',
      detail: 'Ticket ID and routing rule stay linked for operational review.',
    },
    trailHeading: 'Execution log',
    events: [
      { time: '11:05:01', title: 'Request classified', detail: 'Category: Account access' },
      { time: '11:05:02', title: 'Ticket created', detail: 'TASK-DEMO-024 recorded' },
      { time: '11:05:03', title: 'Queue assigned', detail: 'Identity support · rule ACCESS-01' },
    ],
    outcome: 'Routing completed within policy. No account permissions changed.',
  },
  {
    id: 'alerts',
    tabLabel: 'Alerts',
    category: 'Operational monitoring',
    title: 'Service health alert',
    reference: 'ALT-DEMO-008',
    status: 'Threshold crossed',
    statusClass: 'bg-[#FFF3D6] text-[#805300] ring-1 ring-[#F2D59B]',
    Icon: BellAlertIcon,
    OutcomeIcon: BellAlertIcon,
    artifactCallout: {
      label: 'Agent turns noisy signals into 1 alert',
      detail: 'Detects the 4.8% spike, groups 8 signals, and notifies on-call.',
    },
    artifact: <AlertArtifact />,
    trailCallout: {
      label: 'Alert timeline explains why it fired',
      detail: 'Threshold breach, deduplication, and delivery are logged together.',
    },
    trailHeading: 'Alert timeline',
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

function CalloutAnnotation({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="relative flex flex-col items-start">
      <div className="inline-flex max-w-full items-start gap-2 rounded-lg border border-signal/40 bg-dark-base px-3 py-1.5 text-left shadow-[0_6px_16px_rgba(9,24,40,0.16)]">
        <span
          aria-hidden="true"
          className="mt-1 h-2 w-2 shrink-0 rounded-full bg-signal ring-2 ring-signal/30"
        />
        <div className="min-w-0">
          <p className="text-[12px] font-bold leading-4 text-on-dark">{label}</p>
          <p className="text-[11px] leading-4 text-on-dark/80">{detail}</p>
        </div>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 15"
        fill="none"
        className="ml-6 -mb-[2px] block h-[14px] w-[20px] text-brand-medium"
      >
        <path d="M10 0V11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path
          d="M5.5 7.5L10 12.5L14.5 7.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export default function HeroWorkflowShowcase() {
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const workflow = WORKFLOWS[activeIndex]
  const HeaderIcon = workflow.Icon
  const OutcomeIcon = workflow.OutcomeIcon
  const panelId = `${baseId}-panel`
  const activeTabId = `${baseId}-tab-${workflow.id}`

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % WORKFLOWS.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index + WORKFLOWS.length - 1) % WORKFLOWS.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = WORKFLOWS.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      setActiveIndex(nextIndex)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C6DDF0] bg-gradient-to-br from-[#DCECF7] via-[#E8F4FB] to-[#D2E6F4] p-4 sm:p-6"
      style={{
        backgroundImage:
          'radial-gradient(circle at 88% 12%, rgba(24,184,199,0.16), transparent 42%), radial-gradient(circle at 12% 88%, rgba(21,96,184,0.12), transparent 46%), linear-gradient(145deg, #DDECF7 0%, #EAF4FB 52%, #D4E7F5 100%)',
      }}
    >
      {/* Screen-reader announcement on tab change */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Showing {workflow.tabLabel} example: {workflow.title}
      </p>

      {/* Bottom Mews-style 4-pill tab switcher (placed before panel in DOM for Tab order, ordered visually below) */}
      <div className="order-2 mt-4">
        <div
          role="tablist"
          aria-label="Agent workflow examples"
          className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center"
        >
          {WORKFLOWS.map((item, index) => {
            const isActive = index === activeIndex
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                id={`${baseId}-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={panelId}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.07em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-medium focus-visible:ring-offset-2 ${
                  isActive
                    ? 'bg-dark-base text-on-dark shadow-[0_4px_14px_rgba(9,24,40,0.28)] ring-1 ring-signal/60'
                    : 'bg-[#365371]/85 text-white/95 hover:bg-brand'
                }`}
              >
                {isActive && (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal" />
                )}
                {item.tabLabel}
              </button>
            )
          })}
        </div>
        <p className="mt-2.5 text-center text-[11px] font-medium text-[#4A6585]">
          Illustrative workflows · Synthetic data, not customer records
        </p>
      </div>

      {/* Elevated product preview window */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        tabIndex={0}
        className="order-1 overflow-hidden rounded-xl border border-[#C6DDF0] bg-white shadow-[0_14px_38px_rgba(9,24,40,0.11)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-medium focus-visible:ring-offset-2"
      >
        {/* Console window bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EEF7] bg-[#F6FAFD] px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/8 text-brand-medium">
              <HeaderIcon aria-hidden="true" className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4A6585]">
                {workflow.category}
              </p>
              <h2 className="truncate text-[14px] font-bold leading-5 text-[#0D1B2A]">
                {workflow.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-medium text-[#4A6585]">
              {workflow.reference}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${workflow.statusClass}`}
            >
              {workflow.status}
            </span>
          </div>
        </div>

        {/* Annotated workflow content */}
        <div className="flex flex-col justify-between gap-3 p-3.5 sm:p-4 lg:min-h-[380px]">
          {/* Zone 1: Agent artifact with callout + arrow */}
          <div>
            <CalloutAnnotation
              label={workflow.artifactCallout.label}
              detail={workflow.artifactCallout.detail}
            />
            <div className="rounded-xl border border-[#D7E7F5] bg-white p-3 shadow-[0_1px_3px_rgba(9,24,40,0.04)]">
              {workflow.artifact}
            </div>
          </div>

          {/* Zone 2: Audit / provenance / execution / alert trail with callout + arrow */}
          <div>
            <CalloutAnnotation
              label={workflow.trailCallout.label}
              detail={workflow.trailCallout.detail}
            />
            <div className="rounded-xl border border-[#D7E7F5] bg-[#FAFCFE] p-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A6585]">
                  {workflow.trailHeading}
                </h3>
                <span className="font-mono text-[10px] text-[#4A6585]">16 Dec 2026 · UTC</span>
              </div>
              <ol className="mt-2 space-y-1.5">
                {workflow.events.map((event) => (
                  <li key={event.time} className="flex items-start gap-2.5 text-[12px] leading-4">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-[#0D1B2A]">{event.title}</span>
                      <span className="text-[#4A6585]"> — {event.detail}</span>
                    </div>
                    <time
                      dateTime={`2026-12-16T${event.time}Z`}
                      className="shrink-0 font-mono text-[11px] tabular-nums text-[#4A6585]"
                    >
                      {event.time}
                    </time>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Policy guardrail footer */}
        <div className="flex items-center gap-2 border-t border-[#D7E7F5] bg-[#EFF6FB] px-4 py-2.5">
          <OutcomeIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-medium" />
          <p className="text-[12px] font-medium leading-4 text-brand">{workflow.outcome}</p>
        </div>
      </div>
    </div>
  )
}
