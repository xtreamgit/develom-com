const CONTACT_PREFILL_KEY = 'develom:contact-prefill'

export function saveContactPrefill(name: string, email: string) {
  try {
    sessionStorage.setItem(CONTACT_PREFILL_KEY, JSON.stringify({ name, email }))
  } catch {
    // The contact form still works when browser storage is unavailable.
  }
}

export function takeContactPrefill() {
  try {
    const saved = sessionStorage.getItem(CONTACT_PREFILL_KEY)
    if (!saved) return null
    sessionStorage.removeItem(CONTACT_PREFILL_KEY)
    const info = JSON.parse(saved)
    if (typeof info?.name === 'string' && typeof info?.email === 'string') {
      return { name: info.name, email: info.email }
    }
  } catch {
    return null
  }
  return null
}
