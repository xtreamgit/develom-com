export const ANALYTICS_CONSENT_COOKIE = 'consent_analytics'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365
const consentCookiePattern = new RegExp(
  `(?:^|;\\s*)${ANALYTICS_CONSENT_COOKIE}=(true|false)(?:;|$)`,
)

export function readAnalyticsConsent(): boolean | null {
  const value = document.cookie.match(consentCookiePattern)?.[1]
  return value === undefined ? null : value === 'true'
}

export function saveAnalyticsConsent(analytics: boolean) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${ANALYTICS_CONSENT_COOKIE}=${analytics}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`
  try {
    localStorage.setItem(ANALYTICS_CONSENT_COOKIE, `${analytics}:${Date.now()}`)
  } catch {
    // The cookie still persists the choice when local storage is unavailable.
  }
}

function consentSettings(analytics: boolean) {
  return {
    ad_storage: 'denied',
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  }
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function updateAnalyticsConsent(analytics: boolean) {
  window.gtag?.('consent', 'update', consentSettings(analytics))
}

export function googleAnalyticsBootstrap(gaId: string) {
  const id = JSON.stringify(gaId).replace(/</g, '\\u003c')
  // The site's GA4 stream already tracks browser history changes. A second SPA tracker would duplicate them.
  return `
    (() => {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', ${JSON.stringify(consentSettings(false))});
      const savedConsent = document.cookie.match(${consentCookiePattern});
      if (savedConsent) {
        window.gtag('consent', 'update', savedConsent[1] === 'true'
          ? ${JSON.stringify(consentSettings(true))}
          : ${JSON.stringify(consentSettings(false))});
      }
      window.gtag('js', new Date());
      window.gtag('config', ${id});
    })();
  `
}
