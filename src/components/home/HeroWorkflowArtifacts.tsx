import { CheckIcon } from '@heroicons/react/24/outline'

function MetricPair({
  items,
}: {
  items: { label: string; value: string; emphasis?: 'amber' | 'default' }[]
}) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-2">
      {items.map((item) => (
        <div
          key={item.label}
          className={`rounded-lg border px-2.5 py-1.5 ${
            item.emphasis === 'amber'
              ? 'border-[#F2D59B] bg-[#FFFBF2]'
              : 'border-[#E2EEF7] bg-[#F8FBFD]'
          }`}
        >
          <dt className="text-[11px] font-medium leading-4 text-[#4A6585]">{item.label}</dt>
          <dd
            className={`mt-0.5 text-[14px] font-bold tabular-nums leading-5 ${
              item.emphasis === 'amber' ? 'text-[#8A5400]' : 'text-[#0D1B2A]'
            }`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function InvoiceArtifact() {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[14px] font-bold text-[#0D1B2A]">Release invoice for payment</p>
        <span className="font-mono text-[11px] font-medium text-[#8A5400]">+$2,400 over limit</span>
      </div>
      <MetricPair
        items={[
          { label: 'Invoice amount', value: '$12,400', emphasis: 'amber' },
          { label: 'Auto-approval limit', value: '$10,000' },
        ]}
      />
      <dl className="mt-2.5 flex items-center justify-between border-t border-[#E2EEF7] pt-2 text-[12px]">
        <dt className="text-[#4A6585]">Assigned reviewer</dt>
        <dd className="font-semibold text-[#0D1B2A]">Finance controller</dd>
      </dl>
    </div>
  )
}

export function ReportArtifact() {
  return (
    <div>
      <p className="text-[14px] font-bold text-[#0D1B2A]">Weekly controls summary</p>
      <MetricPair
        items={[
          { label: 'Controls checked', value: '24' },
          { label: 'Evidence gaps', value: '3', emphasis: 'amber' },
        ]}
      />
      <table className="mt-2 w-full text-left text-[12px] leading-4">
        <caption className="sr-only">Compliance report excerpt with source references</caption>
        <thead className="border-b border-[#E2EEF7] text-[11px] text-[#4A6585]">
          <tr>
            <th scope="col" className="pb-1 pr-3 font-medium">
              Control area
            </th>
            <th scope="col" className="pb-1 text-right font-medium">
              Finding
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EFF5FA]">
          <tr>
            <th scope="row" className="py-1 pr-3 font-medium text-[#0D1B2A]">
              Access reviews <span className="font-mono text-[10px] text-brand-medium">[1]</span>
            </th>
            <td className="py-1 text-right font-medium text-[#17624A]">Complete</td>
          </tr>
          <tr>
            <th scope="row" className="py-1 pr-3 font-medium text-[#0D1B2A]">
              Policy evidence <span className="font-mono text-[10px] text-brand-medium">[2]</span>
            </th>
            <td className="py-1 text-right font-medium text-[#8A5400]">3 missing records</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-1.5 border-t border-[#E2EEF7] pt-1.5 text-[11px] leading-4 text-[#4A6585]">
        Sources: [1] Access review export · [2] Evidence register
      </p>
    </div>
  )
}

export function AutomationArtifact() {
  return (
    <div>
      <p className="text-[14px] font-bold text-[#0D1B2A]">Account access request</p>
      <ol aria-label="Automated routing steps" className="mt-2 grid grid-cols-3 gap-2">
        {['Classify', 'Create ticket', 'Route'].map((step, i) => (
          <li
            key={step}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#BDD5EE] bg-[#F4F9FD] px-2 py-1.5 text-center"
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-medium/12 text-brand-medium">
              <CheckIcon aria-hidden="true" className="h-3 w-3 stroke-[2.2]" />
            </span>
            <span className="text-[11px] font-semibold leading-4 text-[#0D1B2A]">
              {i + 1}. {step}
            </span>
          </li>
        ))}
      </ol>
      <MetricPair
        items={[
          { label: 'Ticket created', value: 'TASK-DEMO-024' },
          { label: 'Assigned queue', value: 'Identity support' },
        ]}
      />
      <p className="mt-2 text-[11px] leading-4 text-[#4A6585]">
        Routing rule <span className="font-mono font-medium text-[#0D3268]">ACCESS-01</span> · No
        manual triage needed
      </p>
    </div>
  )
}

export function AlertArtifact() {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[14px] font-bold text-[#0D1B2A]">Payment-processing errors</p>
        <span className="font-mono text-[11px] font-medium text-[#8A5400]">2.4× threshold</span>
      </div>
      <MetricPair
        items={[
          { label: 'Observed error rate', value: '4.8%', emphasis: 'amber' },
          { label: 'Alert threshold', value: '2.0%' },
        ]}
      />
      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#E2EEF7] bg-[#F8FBFD] px-3 py-2 text-[12px]">
        <span className="font-semibold text-[#0D1B2A]">8 repeated signals → 1 incident</span>
        <span className="text-[#4A6585]">Notified: On-call ops</span>
      </div>
    </div>
  )
}
