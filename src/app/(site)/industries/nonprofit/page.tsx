import type { Metadata } from 'next'
import IndustryPage, { type IndustryPageProps } from '@/components/industries/IndustryPage'

const url = 'https://develom.com/industries/nonprofit'
const title = 'AI for nonprofits: Grant reporting and data privacy | Develom'
const description =
  'Develom helps nonprofits pilot and run AI for grant reporting, protect donor and beneficiary data, and prepare finance-reviewed evidence for audits and Form 990.'
const image = '/og-home.png'
const serviceDescription =
  'Develom is a managed AI operations partner for nonprofits. We map a reporting workflow, run it in your environment, and take responsibility for the agreed results, from pilot to governed, audit-ready production.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    type: 'website',
    url,
    images: [{ url: image, width: 1200, height: 630, alt: 'Develom' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
}

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'AI for nonprofits',
  serviceType: 'Managed AI operations',
  description: serviceDescription,
  url,
  provider: { '@type': 'Organization', name: 'Develom LLC', url: 'https://develom.com' },
  audience: { '@type': 'Audience', audienceType: 'Nonprofit organizations' },
}

const columns = [
  {
    title: 'Map the work',
    description:
      'Name the report owner, source systems and finance reviewer. Agree on how to measure staff time and whether every number can be traced to a record.',
    icon: '01',
  },
  {
    title: 'Run it in your environment',
    description:
      'Use approved tools and narrowly scoped access. Keep donor and beneficiary records in the systems your staff already control.',
    icon: '02',
  },
  {
    title: 'Agree on what passes',
    description:
      'Test the draft against the award and evidence. Before going live, agree who owns approvals, exception handling and ongoing support.',
    icon: '03',
  },
]

const solutions: IndustryPageProps['solutions'] = [
  {
    category: 'Automate & Optimize',
    items:
      'Build a grant obligations tracker and assemble draft reports from approved sources, following each award’s reporting instructions.',
  },
  {
    category: 'Analyze & Predict',
    items:
      'Compare reported totals with the ledger and flag gaps in the evidence. Finance determines how to classify and reconcile restricted spending.',
  },
  {
    category: 'Protect & Detect',
    items:
      'Put your nonprofit AI policy into practice with approved tools, role-based access, redaction rules, a retention schedule and an incident owner.',
  },
  {
    category: 'Engage & Assist',
    items:
      'Draft donor stewardship messages from approved, non-sensitive information. Staff check the facts, confirm communication preferences and decide what to send.',
  },
]

const faqs = [
  {
    question: 'What should a nonprofit AI policy include?',
    answer:
      'List approved tools and uses, prohibited inputs, who can access or export data, retention and deletion rules, and which outputs need human approval. Assign a policy owner to review it on a set schedule and name who handles exceptions and incidents. Have leadership approve it and give staff examples of what they may and may not share.',
  },
  {
    question:
      'How do small nonprofits write grant reports while protecting donor and beneficiary data?',
    answer:
      'Start with the award and the funder’s reporting instructions. Assign each due date and obligation to a staff owner, link every figure to evidence, and draft from aggregate counts or approved redacted records. For federal awards, check the agency’s forms, reporting schedule and award terms. Program staff verify outcomes; finance reconciles expenses before anyone submits the report.',
  },
  {
    question:
      'How do nonprofits track restricted funds and support Form 990 or audit preparation with AI?',
    answer:
      'Tag expenses with the fund or award in the accounting system, keep the source record and approval, and have finance reconcile balances against the restriction. AI can flag missing tags or assemble an evidence index for a finance reviewer. It does not make accounting determinations, file Form 990 or provide audit assurance.',
  },
  {
    question: 'How should nonprofits evaluate grant management and AI workflows?',
    answer:
      'Run one redacted award through the workflow. Can staff assign each obligation and due date, trace each figure to evidence, flag restricted spending, limit access, record approvals and export the final packet? Compare staff time and implementation cost with today’s process, and name who will maintain it before choosing how to proceed.',
  },
  {
    question: 'How do nonprofits protect donor data from breaches when using AI?',
    answer:
      'Use only approved tools and give each role the least access it needs. Redact or aggregate records before use, restrict exports, check provider training and retention settings, and test deletion. Keep payment details, credentials and identifiable donor or beneficiary records out of AI tools. Name who can revoke access, investigate exposure and coordinate notifications.',
  },
  {
    question: 'How does Develom scope a first nonprofit AI pilot?',
    answer:
      'Bring one redacted or synthetic reporting workflow and identify the staff owner and finance reviewer. We map the award, evidence and sign-off steps, then estimate staff time and implementation cost and agree who will own the workflow before you commit.',
  },
]

const grantSteps = [
  {
    title: 'Extract obligations from the award',
    body: 'The sample food access award calls for a quarterly report on households served and spending on eligible distribution expenses.',
  },
  {
    title: 'Assign deadlines and owners',
    body: 'The report is due October 15. The program lead locks the counts by October 5; finance reviews the ledger by October 10.',
  },
  {
    title: 'Link each metric and expense to evidence',
    body: 'The draft links 120 households served to the aggregate program log and a $480 expense to invoice DEMO-17 and its ledger entry.',
  },
  {
    title: 'Flag exceptions and restricted funds',
    body: 'A $75 fundraising charge appears under the food access award. Flag it for finance and leave it out of the draft eligible total pending review. The AI does not change the ledger.',
  },
  {
    title: 'Route the draft for staff and finance approval',
    body: 'Program staff verify outcomes. Finance checks the restricted-fund coding and expenses. The report owner records both approvals and submits the final report.',
  },
]

function GrantReportingExample() {
  return (
    <section
      aria-labelledby="grant-reporting-example"
      className="border-y border-[#E2E8F0] bg-white px-6 py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1000px]">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-widest text-blue">
          Worked example · Synthetic records
        </p>
        <h2 id="grant-reporting-example" className="text-2xl font-bold text-navy md:text-4xl">
          From grant award to funder report
        </h2>
        <p className="mt-5 max-w-[680px] leading-relaxed text-muted">
          A small food access nonprofit needs one quarterly reporting packet. The award, figures,
          donor records and beneficiary records in this example are all synthetic.
        </p>
        <div className="mt-8 grid items-start gap-8 md:grid-cols-[1fr_320px]">
          <ol
            role="list"
            className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
          >
            {grantSteps.map(({ title, body }, index) => (
              <li key={title} className="flex gap-4 p-5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue/10 text-sm font-bold text-blue"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold text-navy">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <aside
            aria-labelledby="nonprofit-data-guardrails"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
          >
            <h3 id="nonprofit-data-guardrails" className="font-bold text-navy">
              What goes into the draft
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The AI tool sees aggregate counts, approved excerpts and reference IDs. Only
              authorized staff can open the original evidence. Keep names, contact details, case
              notes, payment details and credentials out of the AI tool and its logs.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Set a deletion date for temporary drafts and logs. Retain the approved report and its
              evidence in your own systems according to the award and your records schedule. Staff
              check every figure and approve the report before it leaves the organization.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Follow the instructions in your award. Use the{' '}
              <a
                href="https://www.irs.gov/forms-pubs/about-form-990"
                className="font-semibold text-blue underline underline-offset-2"
              >
                IRS Form 990 guidance
              </a>{' '}
              for filing information, and have your nonprofit finance reviewer verify any compliance
              examples against your obligations.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default function NonprofitPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema).replace(/</g, '\\u003c'),
        }}
      />
      <IndustryPage
        eyebrow="Industries / Nonprofit"
        hero={{
          headline: 'AI for nonprofits',
          subheadline:
            'AI for nonprofits can help a small team prepare a grant report without exposing donor or beneficiary records. Start with one report your program and finance staff can verify.',
          cta: 'Scope a reporting pilot',
        }}
        problem={{
          headline: 'A grant report should be easy to check',
          body: 'Program staff know the outcomes, development owns the deadline, and finance knows which costs the award can cover. When that evidence is scattered across spreadsheets and inboxes, it takes time to reconcile. Executive directors and board sponsors need to know who owns the report and what staff can check before it goes to a funder.',
        }}
        stakes={{
          eyebrow: 'Protect the people behind the numbers',
          body: 'A missing receipt or a wrong fund code needs a person’s judgment. A donor list or a beneficiary case note should never travel with the draft.',
          approachTitle: 'Keep staff in control',
          approachBody: 'Give each person only the access they need and record who signs off.',
        }}
        whatWeDo={{
          headline: 'From one pilot to a workflow your team can run',
          body: serviceDescription,
          columns,
        }}
        workedExample={<GrantReportingExample />}
        solutions={solutions}
        trust="Staff approve and send outreach and reports. Your finance reviewer verifies compliance examples and remains responsible for filings and audit handoff. AI does not provide audit assurance or guarantee compliance."
        faqs={faqs}
        pilotLink={{ href: '/contact', solutionsLabel: 'Scope a reporting pilot' }}
        ctaClose={{
          headline: 'Start with one grant report',
          body: 'Bring a redacted or synthetic reporting workflow to the conversation. We’ll estimate staff time and implementation cost and agree on who owns the work before you commit. Please don’t send actual donor or beneficiary records.',
          cta: 'Scope a reporting pilot',
        }}
      />
    </>
  )
}
