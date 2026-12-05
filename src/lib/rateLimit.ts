type Window = { count: number; resetAt: number }

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number }

const SWEEP_THRESHOLD = 5000

export function getClientIp(req: Request): string {
  return (
    req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}

/**
 * Fixed-window, in-memory limiter. State lives per server instance, so treat it as
 * burst protection rather than a global guarantee.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, Window>()

  function sweep(now: number) {
    for (const [key, window] of windows) {
      if (window.resetAt <= now) windows.delete(key)
    }
  }

  return function check(key: string, now = Date.now()): RateLimitResult {
    if (windows.size >= SWEEP_THRESHOLD) sweep(now)

    const window = windows.get(key)
    if (!window || window.resetAt <= now) {
      windows.set(key, { count: 1, resetAt: now + windowMs })
      return { allowed: true }
    }
    if (window.count >= limit) {
      return { allowed: false, retryAfterSeconds: Math.ceil((window.resetAt - now) / 1000) }
    }
    window.count += 1
    return { allowed: true }
  }
}
