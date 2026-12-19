import crypto from 'node:crypto'
import path from 'node:path'

export interface GatedDownloadAsset {
  filename: string
  contentType: string
  filePath: string
}

export const GATED_DOWNLOADS: Record<string, GatedDownloadAsset> = {
  'ai-governance-guide': {
    filename: 'Develom_AI_Governance_Methods.pdf',
    contentType: 'application/pdf',
    filePath: path.join(process.cwd(), 'private', 'downloads', 'Develom_AI_Governance_Methods.pdf'),
  },
}

const DEFAULT_TOKEN_TTL_MS = 30 * 60 * 1000

function getDownloadSigningSecret(): string | null {
  return process.env.DOWNLOAD_TOKEN_SECRET || process.env.PAYLOAD_SECRET || null
}

function signPayload(secret: string, encodedPayload: string): Buffer {
  return crypto.createHmac('sha256', secret).update(`gated-download:${encodedPayload}`).digest()
}

export function createDownloadToken(
  slug: string,
  ttlMs: number = DEFAULT_TOKEN_TTL_MS,
): string | null {
  if (!Object.prototype.hasOwnProperty.call(GATED_DOWNLOADS, slug)) {
    return null
  }
  const secret = getDownloadSigningSecret()
  if (!secret) {
    return null
  }

  const encodedPayload = Buffer.from(
    JSON.stringify({ slug, exp: Date.now() + ttlMs }),
    'utf8',
  ).toString('base64url')
  const signature = signPayload(secret, encodedPayload).toString('base64url')
  return `${encodedPayload}.${signature}`
}

export function verifyDownloadToken(slug: string, token: string | null | undefined): boolean {
  if (!Object.prototype.hasOwnProperty.call(GATED_DOWNLOADS, slug)) {
    return false
  }
  if (!token || typeof token !== 'string') {
    return false
  }
  const secret = getDownloadSigningSecret()
  if (!secret) {
    return false
  }

  const parts = token.split('.')
  if (parts.length !== 2) {
    return false
  }
  const [encodedPayload, providedSig] = parts
  if (!encodedPayload || !providedSig) {
    return false
  }

  const expectedBuf = signPayload(secret, encodedPayload)
  const providedBuf = Buffer.from(providedSig, 'base64url')
  if (expectedBuf.length !== providedBuf.length) {
    return false
  }
  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return false
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      slug?: unknown
      exp?: unknown
    }
    return parsed.slug === slug && typeof parsed.exp === 'number' && parsed.exp > Date.now()
  } catch {
    return false
  }
}

export function buildGatedDownloadUrl(slug: string, ttlMs?: number): string | null {
  const token = createDownloadToken(slug, ttlMs)
  if (!token) {
    return null
  }
  return `/api/downloads/${encodeURIComponent(slug)}?token=${encodeURIComponent(token)}`
}
