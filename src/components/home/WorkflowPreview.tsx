import { CheckIcon, DocumentTextIcon, LockClosedIcon } from '@heroicons/react/24/outline'

const auditEvents = [
  {
    time: '09:41:02',
    title: 'Invoice matched',
    detail: 'Agent verified purchase order + receipt',
  },
  {
    time: '09:41:03',
    title: 'Policy checked',
    detail: 'Amount exceeds automatic approval limit',
  },
  {
    time: '09:41:04',
    title: 'Routed for human review',
    detail: 'Assigned to Finance controller',
  },
]

export default function WorkflowPreview() {
  return (
    <figure className="w-full text-[#0D1B2A]">
      <div className="overflow-hidden rounded-lg border border-[#BDD5EE] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4 sm:px-6">
          <DocumentTextIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-medium" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4A6585]">
              Finance operations
            </p>
            <h2 className="mt-0.5 text-lg font-bold">Invoice approval</h2>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs text-[#4A6585]">INV-DEMO-042</p>
            <p className="rounded-sm bg-[#FFF4DA] px-2.5 py-1 text-xs font-semibold text-[#805300]">
              Approval required
            </p>
          </div>

          <p className="mt-4 text-sm text-[#4A6585]">Proposed action</p>
          <p className="mt-1 text-[18px] font-semibold leading-snug">Release invoice for payment</p>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-[#E2E8F0] py-4">
            <div>
              <dt className="text-xs text-[#4A6585]">Invoice amount</dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums">$12,400</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4A6585]">Automatic approval limit</dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums">$10,000</dd>
            </div>
            <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <dt className="text-xs text-[#4A6585]">Assigned approver</dt>
              <dd className="text-sm font-semibold">Finance controller</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4A6585]">
              Audit trail
            </h3>
            <p className="text-xs text-[#4A6585]">16 Dec 2026 · UTC</p>
          </div>
          <ol className="mt-3 space-y-3">
            {auditEvents.map((event) => (
              <li key={event.time} className="flex items-start gap-2.5">
                <CheckIcon
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-medium"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-5">{event.title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-[#4A6585]">{event.detail}</p>
                </div>
                <time
                  dateTime={`2026-12-16T${event.time}Z`}
                  className="shrink-0 pt-0.5 font-mono text-xs tabular-nums text-[#4A6585]"
                >
                  {event.time}
                </time>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-start gap-2 border-t border-[#BDD5EE] bg-ground px-5 py-3 sm:px-6">
          <LockClosedIcon
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-medium"
          />
          <p className="text-xs font-medium leading-5 text-brand">
            On hold. No payment or ERP write until human approval.
          </p>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs leading-5 text-[#4A6585]">
        Illustrative workflow · Synthetic data, not a customer record
      </figcaption>
    </figure>
  )
}
