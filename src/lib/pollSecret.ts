import { createHash, timingSafeEqual } from 'node:crypto'

export function isValidPollSecret(provided: string | null, expected: string): boolean {
  if (!provided || !expected) {
    return false
  }
  const providedHash = createHash('sha256').update(provided).digest()
  const expectedHash = createHash('sha256').update(expected).digest()
  return timingSafeEqual(providedHash, expectedHash)
}
