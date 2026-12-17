import Link from 'next/link'
import WorkflowPreview from './WorkflowPreview'

export default function HomeHero() {
  return (
    <section className="bg-surface-light pt-24 pb-16 px-6">
      <div className="mx-auto max-w-content">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">
          {/* Copy */}
          <div className="min-w-0 flex-1 lg:max-w-[500px] lg:pt-20">
            <h1 className="text-[40px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[#0D1B2A] sm:text-hero">
              AI Agent Orchestration &amp; Governance
            </h1>
            <p className="mt-5 text-lg text-[#4A6585] max-w-narrow">
              Develom builds, orchestrates, and governs AI agents that do real work for your
              business — with the accountability and data protection to back it.
            </p>
            <p className="mt-4 text-[18px] font-semibold text-signal leading-snug max-w-narrow">
              Others hand you the AI. We run the whole job — and we answer for the results.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="btn-signal inline-block rounded-lg px-6 py-3.5 text-[16px] font-bold text-center transition-all focus:outline-none focus:ring-2 focus:ring-signal focus:ring-offset-2"
              >
                Talk to an Expert
              </Link>
              <Link
                href="/services"
                className="inline-block rounded-lg border border-[#BDD5EE] px-6 py-3.5 text-[16px] font-semibold text-[#4A6585] text-center hover:border-[#D0E6F5] hover:bg-ground transition-all focus:outline-none focus:ring-2 focus:ring-[#BDD5EE]"
              >
                See How It Works
              </Link>
            </div>
          </div>

          <div className="min-w-0 flex-1 lg:max-w-[560px]">
            <WorkflowPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
