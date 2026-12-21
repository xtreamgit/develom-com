import Link from 'next/link'
import HeroWorkflowShowcase from './HeroWorkflowShowcase'

export default function HomeHero() {
  return (
    <section className="bg-surface-light pt-20 pb-10 px-4 sm:pt-24 sm:pb-14 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-stretch">
          {/* Left panel: Dark value-proposition card */}
          <div
            className="relative flex flex-col justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-dark-base px-7 py-10 shadow-lg sm:px-10 sm:py-12 lg:px-11 lg:py-12"
            style={{
              backgroundImage:
                'radial-gradient(circle at 92% 8%, rgba(24,184,199,0.14), transparent 44%), radial-gradient(circle at 8% 95%, rgba(21,96,184,0.22), transparent 50%)',
            }}
          >
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-signal/35 bg-signal/15">
                <img src="/develom_logo.svg" alt="" aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-signal">
                Managed AI Workforce
              </span>
            </div>

            <h1 className="mt-6 text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] text-on-dark sm:text-[42px] lg:text-[46px]">
              AI Agent Orchestration &amp; Governance
            </h1>

            <p className="mt-5 text-[16px] leading-[1.6] text-on-dark/75 sm:text-[17px]">
              Develom builds, orchestrates, and governs AI agents that do real work for your
              business — with the accountability and data protection to back it.
            </p>

            <p className="mt-4 text-[16px] font-semibold leading-[1.45] text-signal sm:text-[17px]">
              Others hand you the AI. We run the whole job — and we answer for the results.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/contact"
                className="btn-signal inline-flex items-center justify-center rounded-full px-6 py-3.5 text-[15px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-dark-base"
              >
                Talk to an Expert
              </Link>
              <Link
                href="/services"
                className="btn-ghost-dark inline-flex items-center justify-center rounded-full px-6 py-3.5 text-[15px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-dark/60 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-base"
              >
                See How It Works
              </Link>
            </div>
          </div>

          {/* Right panel: Annotated product preview + four-tab switcher */}
          <HeroWorkflowShowcase />
        </div>
      </div>
    </section>
  )
}
