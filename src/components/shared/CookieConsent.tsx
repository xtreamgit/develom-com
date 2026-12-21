'use client'

import { useState, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import {
  ANALYTICS_CONSENT_COOKIE,
  readAnalyticsConsent,
  updateAnalyticsConsent,
} from '@/lib/analytics'

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

function filterInsightsEvent<T>(event: T): T | null {
  return readAnalyticsConsent() === true ? event : null
}

export default function CookieConsent() {
  const [insightsLoaded, setInsightsLoaded] = useState(false)
  const [bannerVisible, setBannerVisible] = useState(false)

  useEffect(() => {
    const stored = readAnalyticsConsent()
    if (stored === null) {
      const t = setTimeout(() => setBannerVisible(true), 600)
      return () => clearTimeout(t)
    }
    if (stored) setInsightsLoaded(true)
  }, [])

  function chooseConsent(analytics: boolean) {
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${ANALYTICS_CONSENT_COOKIE}=${analytics}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`
    updateAnalyticsConsent(analytics)
    if (analytics) setInsightsLoaded(true)
    setBannerVisible(false)
  }

  return (
    <>
      {insightsLoaded && (
        <>
          <Analytics beforeSend={filterInsightsEvent} />
          <SpeedInsights beforeSend={filterInsightsEvent} />
        </>
      )}
      <button
        type="button"
        aria-expanded={bannerVisible}
        onClick={() => setBannerVisible(true)}
        className="text-micro text-white/70 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
      >
        Cookie settings
      </button>

      {bannerVisible && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          aria-live="polite"
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0A0F1E]/95 px-6 py-5 backdrop-blur-sm"
        >
          <div className="mx-auto flex max-w-content flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-[13px] leading-relaxed text-white/70">
              <p className="mb-1 font-medium text-white/90">We use cookies</p>
              <p>
                <strong className="font-medium text-white/80">Essential</strong> cookies keep the
                site working. With your consent, Google Analytics can use analytics cookies and
                Vercel can measure site usage and performance. Without consent, Google Analytics may
                still send cookieless measurements. You can change your choice in Cookie settings.{' '}
                <a href="/privacy-policy" className="underline hover:text-white">
                  Privacy Policy
                </a>
              </p>
            </div>
            <div className="flex shrink-0 gap-3">
              <button
                type="button"
                onClick={() => chooseConsent(false)}
                className="rounded px-4 py-2 text-[13px] font-medium text-white/50 hover:text-white"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => chooseConsent(true)}
                className="rounded bg-blue px-5 py-2 text-[13px] font-semibold text-white hover:opacity-90"
              >
                Accept analytics
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
