import type { Metadata } from 'next'
import Link from 'next/link'
import SecurityReviewForm from '@/components/trust/SecurityReviewForm'

export const metadata: Metadata = {
  title: 'Trust & Security | Develom',
  description:
    'Review the architecture, access boundaries, audit requirements, and regulatory questions for your Develom AI workflow. Request a security review.',
  alternates: { canonical: '/trust' },
  openGraph: {
    title: 'Trust & Security | Develom',
    description: 'Start with the architecture. Define the controls. Ask for the evidence.',
    url: '/trust',
    type: 'website',
  },
}

const architecture = [
  {
    name: 'Runtime & network',
    services: 'Cloud Run · VPC',
    review:
      'Service identities, ingress, egress, private connectivity, and the boundary between your systems and the agent runtime.',
  },
  {
    name: 'Credentials & keys',
    services: 'IAM · Secret Manager · Cloud KMS',
    review:
      'Who can retrieve each secret, where credentials are used, how they are rotated, and whether customer-managed encryption keys are required.',
  },
  {
    name: 'Model inference',
    services: 'Vertex AI',
    review:
      'Model and region selection, prompt and output handling, provider terms, and any external services that receive workflow data.',
  },
  {
    name: 'Evidence & operations',
    services: 'Cloud Logging · Cloud Storage',
    review:
      'Events to capture, sensitive-data redaction, access to logs, retention and deletion periods, and incident-response ownership.',
  },
]

const controls = [
  {
    title: 'Bound the access.',
    text: 'Identify the systems, accounts, and permissions each workflow needs. Review how agent credentials are isolated from prompts and third-party tools, and who can revoke access.',
    evidence: 'Review: permission matrix and credential flow',
  },
  {
    title: 'Name the approver.',
    text: 'Define which actions can run automatically, which need a named human approver, and what happens when an action exceeds its authorization limit.',
    evidence: 'Review: approval policy and escalation path',
  },
  {
    title: 'Keep the record.',
    text: 'Specify how actions, decisions, approvals, and failures are attributed. Set retention, export, and deletion requirements for the workflow—not a generic default.',
    evidence: 'Review: sample audit record and retention policy',
  },
]

const frameworks = [
  {
    name: 'HIPAA',
    scope: 'Healthcare',
    questions:
      'PHI boundaries, access controls, audit records, and whether a business associate agreement is required.',
  },
  {
    name: 'AML / KYC',
    scope: 'Financial services',
    questions:
      'Source traceability, review decisions, escalation ownership, and evidence retention under applicable rules.',
  },
  {
    name: 'GDPR / CCPA',
    scope: 'Personal information',
    questions:
      'Data roles, purpose and minimization, subprocessors, residency, and access or deletion requests.',
  },
  {
    name: 'FDA',
    scope: 'Regulated workflows',
    questions:
      'Intended use, validation scope, change control, and electronic-record requirements where applicable.',
  },
]

const faqs = [
  {
    question: 'Where will our data be stored?',
    answer:
      'That depends on the deployment. Ask for a data-flow diagram identifying the cloud project, regions, storage, backups, model endpoints, and any third-party services. This page does not guarantee that data stays in a particular account or region.',
  },
  {
    question: 'Will our data be used to train models?',
    answer:
      'Model-data handling depends on the provider, product settings, and endpoints used. Review training and retention terms for each service that receives your data, and document the agreed restrictions in the engagement.',
  },
  {
    question: 'Who can access our systems and credentials?',
    answer:
      'Request the access matrix for both agent identities and Develom personnel. Review permission scope, credential isolation, approval requirements, revocation, and any support or emergency access for your deployment.',
  },
  {
    question: 'How long are audit logs retained?',
    answer:
      'Retention is a deployment-specific requirement, not a published fixed period. Agree on the events recorded, redaction, storage location, authorized readers, export, deletion, and any legal holds before production use.',
  },
  {
    question: 'Does this page establish compliance or certification?',
    answer:
      'No. The frameworks listed here are review topics, not certifications or an attestation of compliance. No SOC 2 or ISO 27001 certification is asserted on this page. Your security and legal teams should review the applicable controls and agreements for your deployment.',
  },
  {
    question: 'How do we request security documentation?',
    answer:
      'Use the form below to describe your workflow and review requirements. Ask about available architecture documentation, control evidence, and questionnaires. Availability and any NDA requirements are confirmed during follow-up; submitting the form does not execute an NDA or grant document access.',
  },
]

const sectionHeading = 'text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-tight tracking-tight'
const label = 'text-[12px] font-semibold uppercase tracking-[0.14em]'

export default function TrustPage() {
  return (
    <main id="main-content">
      <section className="bg-dark-base px-6 pb-16 pt-32 text-on-dark md:pb-24 md:pt-40">
        <div className="mx-auto max-w-content">
          <p className={`${label} text-signal`}>Trust &amp; security</p>
          <div className="mt-6 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
            <div>
              <h1 className="max-w-[700px] text-[clamp(2.75rem,5vw,4.5rem)] font-bold leading-[1.08] tracking-[-0.035em]">
                Trust starts with
                <br className="hidden sm:block" /> the details.
              </h1>
              <p className="mt-7 max-w-[580px] text-lg leading-relaxed text-on-dark/75">
                Before an AI workflow touches your business, review where the data goes, who can
                act, and what evidence is left behind.
              </p>
              <a
                href="#security-review"
                className="mt-9 inline-flex min-h-12 items-center justify-center rounded bg-blue px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
              >
                Request a security review{' '}
                <span aria-hidden="true" className="ml-4">
                  ↗
                </span>
              </a>
            </div>
            <nav aria-label="On this page" className="self-end border-t border-on-dark/20 pt-6">
              <p className={`${label} mb-3 text-on-dark/60`}>In this review</p>
              {[
                ['01', 'Architecture & data flow', '#architecture'],
                ['02', 'Access & audit evidence', '#controls'],
                ['03', 'Regulatory requirements', '#frameworks'],
                ['04', 'Security questions', '#questions'],
              ].map(([number, title, href]) => (
                <a
                  key={href}
                  href={href}
                  className="flex min-h-12 items-center gap-4 border-b border-on-dark/15 py-3 text-[15px] transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                >
                  <span className="font-mono text-[12px] text-signal">{number}</span>
                  {title}
                  <span className="ml-auto text-on-dark/60" aria-hidden="true">
                    ↓
                  </span>
                </a>
              ))}
            </nav>
          </div>
          <p className="mt-14 max-w-[780px] border-l-2 border-signal pl-5 text-[14px] leading-relaxed text-on-dark/65">
            A starting point for due diligence, not a compliance attestation. Controls, service
            choices, and contractual commitments must be confirmed for your specific deployment.
          </p>
        </div>
      </section>

      <section
        id="architecture"
        aria-labelledby="architecture-heading"
        className="scroll-mt-24 bg-surface-light px-6 py-20 md:py-24"
      >
        <div className="mx-auto max-w-content">
          <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:gap-16">
            <div>
              <p className={`${label} mb-4 text-brand-medium`}>01 / Architecture</p>
              <h2 id="architecture-heading" className={sectionHeading}>
                Start with the data flow.
              </h2>
            </div>
            <p className="max-w-text text-[17px] leading-relaxed text-muted">
              Develom focuses on GCP-native AI systems. The reference below sets out the services
              and questions to examine together—not a diagram of a live customer environment.
            </p>
          </div>
          <div className="mt-12 border-t border-brand/20">
            {architecture.map((row) => (
              <div
                key={row.name}
                className="grid gap-3 border-b border-brand/20 py-7 md:grid-cols-[1fr_1.2fr] md:gap-16"
              >
                <div>
                  <h3 className="text-[18px] font-semibold text-brand-900">{row.name}</h3>
                  <p className="mt-2 text-[13px] font-medium text-brand-medium">{row.services}</p>
                </div>
                <p className="max-w-text text-[15px] leading-relaxed text-muted">{row.review}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-text text-[13px] leading-relaxed text-muted">
            Reference architecture only. Hosting location, network isolation, key ownership,
            provider terms, and retention periods require deployment-specific confirmation.
          </p>
        </div>
      </section>

      <section
        id="controls"
        aria-labelledby="controls-heading"
        className="scroll-mt-24 bg-dark-raised px-6 py-20 text-on-dark md:py-24"
      >
        <div className="mx-auto max-w-content">
          <p className={`${label} mb-4 text-signal`}>02 / Control &amp; accountability</p>
          <h2 id="controls-heading" className={`${sectionHeading} max-w-[640px]`}>
            Make permissions explicit.
            <br />
            Make decisions traceable.
          </h2>
          <p className="mt-5 max-w-text text-[17px] leading-relaxed text-on-dark/70">
            Three areas to resolve in a workflow security review, with evidence to request for each.
          </p>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {controls.map((control) => (
              <div key={control.title} className="flex flex-col border-t-2 border-signal pt-6">
                <h3 className="text-[22px] font-semibold">{control.title}</h3>
                <p className="mb-6 mt-4 text-[15px] leading-relaxed text-on-dark/75">
                  {control.text}
                </p>
                <p className="mt-auto border-t border-on-dark/15 pt-5 text-[13px] leading-relaxed text-signal">
                  {control.evidence}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="frameworks"
        aria-labelledby="frameworks-heading"
        className="scroll-mt-24 bg-white px-6 py-20 md:py-24"
      >
        <div className="mx-auto max-w-content">
          <p className={`${label} mb-4 text-brand-medium`}>03 / Regulatory scope</p>
          <h2 id="frameworks-heading" className={sectionHeading}>
            Map the workflow. Not just the acronym.
          </h2>
          <p className="mt-5 max-w-text text-[17px] leading-relaxed text-muted">
            Applicability depends on your data, jurisdiction, and intended use. These are scoping
            questions for your security and legal teams—not a checklist of certifications Develom
            holds.
          </p>
          <dl className="mt-10 border-t border-brand/20">
            {frameworks.map((framework) => (
              <div
                key={framework.name}
                className="grid gap-3 border-b border-brand/20 py-6 md:grid-cols-[1fr_2fr] md:gap-12"
              >
                <dt>
                  <span className="text-[19px] font-semibold text-brand-900">{framework.name}</span>
                  <span className="mt-1 block text-[13px] text-muted">{framework.scope}</span>
                </dt>
                <dd className="max-w-text text-[15px] leading-relaxed text-muted">
                  {framework.questions}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        id="questions"
        aria-labelledby="questions-heading"
        className="scroll-mt-24 bg-surface-light px-6 py-20 md:py-24"
      >
        <div className="mx-auto grid max-w-content gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <p className={`${label} mb-4 text-brand-medium`}>04 / Security questions</p>
            <h2 id="questions-heading" className={sectionHeading}>
              Ask before
              <br className="hidden lg:block" /> you connect.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted">
              Clear scope is more useful than a blanket promise.
            </p>
          </div>
          <div className="border-t border-brand/20">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-brand/20">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] font-semibold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[22px] font-normal text-brand-medium group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-text pb-6 pr-8 text-[15px] leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        id="security-review"
        aria-labelledby="review-heading"
        className="scroll-mt-24 bg-ground px-6 py-20 md:py-24"
      >
        <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className={`${label} mb-4 text-brand-medium`}>Next / Due diligence</p>
            <h2 id="review-heading" className={sectionHeading}>
              Bring your
              <br />
              security questions.
            </h2>
            <p className="mt-6 max-w-narrow text-[17px] leading-relaxed text-muted">
              Tell us what your team needs to evaluate. We can discuss available documentation and
              whether an NDA is required before sharing sensitive material.
            </p>
            <p className="mt-8 text-[14px] font-semibold text-brand-900">
              Useful topics for your request
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-muted marker:text-brand-medium">
              <li>Architecture and data-flow review</li>
              <li>Access controls and audit evidence</li>
              <li>Vendor questionnaires and required agreements</li>
            </ul>
            <p className="mt-8 text-[14px] text-muted">
              Have a different question?{' '}
              <Link
                href="/contact"
                className="font-semibold text-brand-medium underline underline-offset-4 hover:text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
              >
                Contact Develom
              </Link>
              .
            </p>
          </div>
          <div className="rounded border border-brand/15 bg-white p-6 sm:p-8">
            <SecurityReviewForm />
          </div>
        </div>
      </section>
    </main>
  )
}
