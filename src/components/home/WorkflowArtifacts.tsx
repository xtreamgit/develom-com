import { CheckIcon } from '@heroicons/react/24/outline'

function Metrics({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#E2E8F0] pt-3">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs leading-5 text-[#4A6585]">{item.label}</dt>
          <dd className="mt-0.5 text-sm font-semibold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function InvoiceArtifact() {
  return (
    <>
      <p className="mt-2 text-xs text-[#4A6585]">Proposed action</p>
      <p className="mt-0.5 text-sm font-semibold">Release invoice for payment</p>
      <Metrics
        items={[
          { label: 'Invoice amount', value: '$12,400' },
          { label: 'Automatic approval limit', value: '$10,000' },
        ]}
      />
      <dl className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <dt className="text-xs text-[#4A6585]">Assigned reviewer</dt>
        <dd className="text-sm font-semibold">Finance controller</dd>
      </dl>
    </>
  )
}

export function ReportArtifact() {
  return (
    <>
      <p className="mt-2 text-sm font-semibold">Weekly controls summary</p>
      <Metrics
        items={[
          { label: 'Controls checked', value: '24' },
          { label: 'Evidence gaps', value: '3' },
        ]}
      />
      <table className="mt-3 w-full text-left text-xs leading-5">
        <caption className="sr-only">Compliance report excerpt with source references</caption>
        <thead className="border-b border-[#E2E8F0] text-[#4A6585]">
          <tr>
            <th scope="col" className="pb-1 pr-3 font-medium">
              Control area
            </th>
            <th scope="col" className="pb-1 font-medium">
              Finding
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="py-1 pr-3 font-medium">
              Access reviews [1]
            </th>
            <td className="py-1">Complete</td>
          </tr>
          <tr>
            <th scope="row" className="py-1 pr-3 font-medium">
              Policy evidence [2]
            </th>
            <td className="py-1">3 missing records</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 border-t border-[#E2E8F0] pt-2 text-xs leading-5 text-[#4A6585]">
        Sources: [1] Access review export · [2] Evidence register
      </p>
    </>
  )
}

export function AutomationArtifact() {
  return (
    <>
      <p className="mt-2 text-sm font-semibold">Account access request</p>
      <ol aria-label="Automated routing steps" className="mt-3 grid grid-cols-3 gap-2">
        {['Classify', 'Create ticket', 'Route'].map((step) => (
          <li
            key={step}
            className="border border-[#BDD5EE] bg-ground px-1 py-2 text-center text-xs font-medium leading-5"
          >
            <CheckIcon aria-hidden="true" className="mx-auto mb-1 h-4 w-4 text-brand-medium" />
            {step}
          </li>
        ))}
      </ol>
      <Metrics
        items={[
          { label: 'Ticket created', value: 'TASK-DEMO-024' },
          { label: 'Assigned queue', value: 'Identity support' },
        ]}
      />
      <p className="mt-3 text-xs leading-5 text-[#4A6585]">
        Routing rule ACCESS-01 · No manual triage needed
      </p>
    </>
  )
}

export function AlertArtifact() {
  return (
    <>
      <p className="mt-2 text-sm font-semibold">Payment-processing errors</p>
      <Metrics
        items={[
          { label: 'Observed error rate', value: '4.8%' },
          { label: 'Alert threshold', value: '2.0%' },
        ]}
      />
      <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-sm font-semibold">
        8 repeated signals → 1 incident
      </p>
      <dl className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <dt className="text-xs text-[#4A6585]">Notified</dt>
        <dd className="text-sm font-semibold">On-call operations</dd>
      </dl>
    </>
  )
}
