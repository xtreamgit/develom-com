import type { Metadata } from 'next'
import Link from 'next/link'
import PilotIntakeForm from '@/components/pilot/PilotIntakeForm'

export const metadata: Metadata = {
  title: 'Managed AI Workforce Pilot | Develom',
  description:
    'Put one governed AI workflow to work in eight weeks. Explore the Develom managed pilot, from discovery and readiness assessment to measured rollout.',
  alternates: { canonical: '/pilot' },
}

const phases = [
  {
    title: 'Discovery',
    description:
      'Choose a workflow to Automate, Optimize, or Accelerate. Together we document the use case, systems and channels, who can do what, data exclusions, and what success looks like.',
  },
  {
    title: 'Security & readiness assessment',
    description:
      'Review the six security boundaries, prioritize findings, and assign remediation across Develom and your team. Production access waits until all critical and high findings are closed and both teams sign off.',
  },
  {
    title: 'Managed pilot',
    description:
      'Launch a front-door agent in your existing tools with scoped permissions, human approval for privileged actions, and reviewable audit records. Develom operates the pilot and reports results against the baseline.',
  },
]

const boundaries = [
  [
    'Agent sandbox',
    'Separate session workloads from the host and restrict direct network and cloud metadata access.',
  ],
  [
    'Credential isolation',
    'Use a vault-backed proxy so raw credentials stay outside the agent’s context.',
  ],
  [
    'Identity & human authorization',
    'Enforce user roles and require human approval for privileged writes and outbound actions.',
  ],
  [
    'Environment & network perimeter',
    'Separate development, staging, and production; authenticate incoming integrations.',
  ],
  [
    'Supply chain & deployment integrity',
    'Review software and images and require approval before production deployment.',
  ],
  [
    'External SaaS & cloud identities',
    'Grant only the delegated permissions needed and treat external content as untrusted.',
  ],
]

const timeline = [
  [
    'Weeks 1–2',
    'Discovery & assessment',
    'Agree on scope and outcomes, sign off on data boundaries, and review readiness.',
  ],
  [
    'Weeks 3–4',
    'Build & harden',
    'Test scoped integrations, approval gates, and containment in an isolated environment.',
  ],
  [
    'Weeks 5–6',
    'Controlled launch',
    'Review go/no-go evidence and bring approved workflows into production.',
  ],
  [
    'Weeks 7–8',
    'Measure & decide',
    'Review adoption, quality, and time saved; decide whether to continue, narrow, or expand.',
  ],
]

export default function PilotPage() {
  return (
    <main id="main-content" className="bg-dark-base">
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-content px-6 pb-20 pt-32 sm:pb-28 sm:pt-40">
          <p className="text-label font-semibold uppercase tracking-widest text-signal">
            Eight-week managed pilot
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Put one AI workflow to work. Know what it delivered.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Develom runs the workflow in the tools your team already uses, with clear permissions,
            human oversight, and a plan to measure results.
          </p>
          <Link
            href="#pilot-intake"
            className="mt-8 inline-flex rounded-lg bg-signal px-6 py-3 font-semibold text-dark-base transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
          >
            Request a pilot
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16" aria-labelledby="pilot-phases">
        <h2 id="pilot-phases" className="text-3xl font-bold text-white">
          Three phases, from scope to results
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {phases.map(({ title, description }, index) => (
            <li key={title} className="rounded-xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm font-semibold text-signal">Phase {index + 1}</p>
              <h3 className="mt-2 text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 leading-relaxed text-white/70">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="border-y border-white/10 bg-white/[0.025]"
        aria-labelledby="pilot-security"
      >
        <div className="mx-auto max-w-content px-6 py-16">
          <h2 id="pilot-security" className="text-3xl font-bold text-white">
            Six security boundaries
          </h2>
          <dl className="mt-8 grid gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
            {boundaries.map(([title, description]) => (
              <div key={title}>
                <dt className="font-semibold text-white">{title}</dt>
                <dd className="mt-2 text-white/70">{description}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-white/70">
            We review alignment with NIST CSF 2.0, the NIST AI Risk Management Framework, and CISA
            Cross-Sector Cybersecurity Performance Goals. We also review applicable requirements
            such as 2 CFR § 200.303(e) for federal award recipients. This is a scope-specific
            review, not a certification or attestation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16" aria-labelledby="pilot-timeline">
        <h2 id="pilot-timeline" className="text-3xl font-bold text-white">
          The eight-week timeline
        </h2>
        <div className="mt-8 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[36rem] text-left text-sm text-white/70">
            <thead className="bg-white/5 text-white">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Weeks
                </th>
                <th scope="col" className="px-4 py-3">
                  Milestone
                </th>
                <th scope="col" className="px-4 py-3">
                  What you get
                </th>
              </tr>
            </thead>
            <tbody>
              {timeline.map(([weeks, milestone, outcome]) => (
                <tr key={weeks} className="border-t border-white/10">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold text-white">
                    {weeks}
                  </th>
                  <td className="px-4 py-3">{milestone}</td>
                  <td className="px-4 py-3">{outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 pb-16" aria-labelledby="pilot-benchmark">
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <h2 id="pilot-benchmark" className="text-2xl font-bold text-white">
            A nonprofit pilot benchmark
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-white/70">
            In one eight-week deployment, a managed agent profiled about 200 prospects and produced
            recurring research briefings and pipeline reports. That’s one past result, not a
            forecast. We set and measure a separate baseline for each pilot.
          </p>
        </div>
      </section>

      <section id="pilot-intake" className="scroll-mt-24 border-t border-white/10 bg-white/[0.025]">
        <div className="mx-auto grid max-w-content gap-8 px-6 py-16 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-3xl font-bold text-white">Start with a discovery call</h2>
            <p className="mt-4 max-w-md leading-relaxed text-white/70">
              Leave your work contact details. We’ll discuss the workflow, the systems it touches,
              and whether it’s a good fit for an eight-week pilot. Don’t send credentials or
              sensitive records.
            </p>
          </div>
          <PilotIntakeForm />
        </div>
      </section>
    </main>
  )
}
