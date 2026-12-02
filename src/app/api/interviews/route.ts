import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { createRateLimiter } from '@/lib/rateLimit'

const MAX_BODY_BYTES = 8 * 1024
const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_COMPANY_LENGTH = 200
const MAX_ANSWER_LENGTH = 200
const MAX_BOTTLENECK_LENGTH = 1000
const MAX_LIST_ITEMS = 20
const SITE_WIDE_HOURLY_LIMIT = 50
const HOUR_MS = 60 * 60 * 1000

const checkClientRateLimit = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })

type InterviewAnswers = {
  companySize: string
  industry: string
  challenges: string[]
  primaryGoal: string
  techTeamSize: string
  infrastructure: string
  compliance: string[]
  aiExperience: string
  biggestBottleneck?: string
}

const SYSTEM_PROMPT = `You are a senior AI solutions consultant at Develom, a custom AI development firm specializing in building production-grade AI applications for businesses. Your job is to analyze a client's profile from a discovery interview and generate a personalized AI roadmap.

Based on the interview data provided, generate a JSON recommendation report. Be specific, practical, and honest. Match solutions to the client's actual situation — factor in their technical maturity, compliance requirements, team size, and goals. Don't oversell or recommend things that don't fit their real constraints.

Return ONLY valid JSON matching this exact schema with no additional text:
{
  "summary": "2-sentence profile summary of this client and their specific AI opportunity",
  "solutions": [
    {
      "title": "Solution name (3-5 words)",
      "useCase": "What this solution does in their specific context (1-2 sentences)",
      "whyItFits": "Why this fits their particular profile — reference their size, industry, or goals (1-2 sentences)",
      "complexity": "Low | Medium | High",
      "timeToValue": "Realistic timeframe, e.g. '4–8 weeks' or '3–6 months'",
      "roiRange": "Realistic impact estimate, e.g. '15–30% cost reduction' or '2× throughput on X process'"
    }
  ],
  "implementationPath": "3-4 sentences describing the recommended sequence for getting started, given their technical maturity",
  "risks": ["Risk or honest caveat 1", "Risk or honest caveat 2", "Risk or honest caveat 3"],
  "nextStep": "One specific, actionable next step they should take this week"
}

Include 3 to 5 solutions. Order them from highest to lowest fit for this client. Be honest about complexity — High means 6+ months and significant engineering. Be realistic about ROI ranges.`

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
}

function isTextList(value: unknown, minItems: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length >= minItems &&
    value.length <= MAX_LIST_ITEMS &&
    value.every((item) => isText(item, MAX_ANSWER_LENGTH))
  )
}

function parseAnswers(value: unknown): InterviewAnswers | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null

  const {
    companySize,
    industry,
    challenges,
    primaryGoal,
    techTeamSize,
    infrastructure,
    compliance = [],
    aiExperience,
    biggestBottleneck,
  } = value as Record<string, unknown>

  if (
    !isText(companySize, MAX_ANSWER_LENGTH) ||
    !isText(industry, MAX_ANSWER_LENGTH) ||
    !isTextList(challenges, 1) ||
    !isText(primaryGoal, MAX_ANSWER_LENGTH) ||
    !isText(techTeamSize, MAX_ANSWER_LENGTH) ||
    !isText(infrastructure, MAX_ANSWER_LENGTH) ||
    !isTextList(compliance, 0) ||
    !isText(aiExperience, MAX_ANSWER_LENGTH) ||
    (biggestBottleneck !== undefined && typeof biggestBottleneck !== 'string')
  ) {
    return null
  }

  return {
    companySize,
    industry,
    challenges,
    primaryGoal,
    techTeamSize,
    infrastructure,
    compliance,
    aiExperience,
    ...(biggestBottleneck?.trim() ? { biggestBottleneck } : {}),
  }
}

function getClientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

async function readBodyWithLimit(req: NextRequest, maxBytes: number): Promise<string | null> {
  if (!req.body) return ''

  const reader = req.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function payloadTooLarge() {
  return NextResponse.json({ message: 'Request is too large.' }, { status: 413 })
}

function buildUserPrompt({
  companySize,
  industry,
  challenges,
  primaryGoal,
  techTeamSize,
  infrastructure,
  compliance,
  aiExperience,
  biggestBottleneck,
}: InterviewAnswers): string {
  const complianceStr = compliance.length > 0 ? compliance.join(', ') : 'None specified'

  return `Client profile from discovery interview:

ORGANIZATION
- Company size: ${companySize}
- Industry: ${industry}

CHALLENGES & GOALS
- Top operational challenges: ${challenges.join(', ')}
- Primary business goal: ${primaryGoal}

TECHNICAL READINESS
- Tech team: ${techTeamSize}
- Infrastructure: ${infrastructure}
- Compliance requirements: ${complianceStr}

AI READINESS
- AI experience level: ${aiExperience}${biggestBottleneck ? `\n- Biggest bottleneck (in their words): "${biggestBottleneck}"` : ''}

Generate the AI roadmap JSON for this client.`
}

export async function POST(req: NextRequest) {
  if (Number(req.headers.get('content-length')) > MAX_BODY_BYTES) return payloadTooLarge()

  let body: unknown
  try {
    const raw = await readBodyWithLimit(req, MAX_BODY_BYTES)
    if (raw === null) return payloadTooLarge()
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 })
  }
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 })
  }

  const { name, email, company, answers: rawAnswers } = body as Record<string, unknown>

  if (typeof name !== 'string' || name.trim().length < 2 || name.length > MAX_NAME_LENGTH) {
    return NextResponse.json({ message: 'Please enter your full name.' }, { status: 422 })
  }
  if (
    typeof email !== 'string' ||
    email.length > MAX_EMAIL_LENGTH ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 422 })
  }
  if (
    company !== undefined &&
    (typeof company !== 'string' || company.length > MAX_COMPANY_LENGTH)
  ) {
    return NextResponse.json({ message: 'Please shorten your company name.' }, { status: 422 })
  }

  const answers = parseAnswers(rawAnswers)
  if (!answers) {
    return NextResponse.json(
      { message: 'Please answer every interview question.' },
      { status: 422 },
    )
  }
  if ((answers.biggestBottleneck?.length ?? 0) > MAX_BOTTLENECK_LENGTH) {
    return NextResponse.json(
      { message: `Please keep your biggest bottleneck under ${MAX_BOTTLENECK_LENGTH} characters.` },
      { status: 422 },
    )
  }

  const clientLimit = checkClientRateLimit(getClientIp(req))
  if (!clientLimit.allowed) {
    return NextResponse.json(
      { message: 'Too many submissions. Please try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(clientLimit.retryAfterSeconds) } },
    )
  }

  const payload = await getPayload({ config: configPromise })

  let recentCount: number
  try {
    const { totalDocs } = await payload.count({
      collection: 'interviews',
      where: { createdAt: { greater_than: new Date(Date.now() - HOUR_MS).toISOString() } },
    })
    recentCount = totalDocs
  } catch (err) {
    console.error('[interviews] DB count error', err)
    return NextResponse.json(
      { message: 'Recommendation service unavailable. Please try again later.' },
      { status: 503 },
    )
  }
  if (recentCount >= SITE_WIDE_HOURLY_LIMIT) {
    console.warn('[interviews] site-wide hourly limit reached')
    return NextResponse.json(
      { message: 'We are receiving an unusually high number of requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': '3600' } },
    )
  }

  const trimmed = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    company: typeof company === 'string' && company.trim() ? company.trim() : undefined,
  }

  let recordId: string | number
  try {
    const record = await payload.create({
      collection: 'interviews',
      data: {
        ...trimmed,
        answers,
        status: 'pending',
        source: 'ai-solution-finder',
      },
    })
    recordId = record.id
  } catch (err) {
    console.error('[interviews] DB insert error', err)
    return NextResponse.json(
      { message: 'We could not generate your recommendations right now. Please try again.' },
      { status: 500 },
    )
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    console.error('[interviews] ANTHROPIC_API_KEY not set')
    await payload
      .update({ collection: 'interviews', id: recordId, data: { status: 'failed' } })
      .catch(() => {})
    return NextResponse.json(
      { message: 'Recommendation service unavailable. We will email your results shortly.' },
      { status: 503 },
    )
  }

  try {
    const client = new Anthropic({ apiKey })
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: buildUserPrompt(answers) }],
    })

    const raw = message.content[0]?.type === 'text' ? message.content[0].text.trim() : ''
    // Strip markdown code fences if Claude wraps the JSON
    const jsonStr = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
    const recommendation = JSON.parse(jsonStr)

    await payload
      .update({
        collection: 'interviews',
        id: recordId,
        data: { recommendation, status: 'generated' },
      })
      .catch((err) => console.error('[interviews] DB update error', err))

    return NextResponse.json({ ok: true, recommendation }, { status: 200 })
  } catch (err) {
    console.error('[interviews] Claude error', err)
    await payload
      .update({ collection: 'interviews', id: recordId, data: { status: 'failed' } })
      .catch(() => {})
    return NextResponse.json(
      { message: 'We could not generate your recommendations right now. Please try again.' },
      { status: 500 },
    )
  }
}
