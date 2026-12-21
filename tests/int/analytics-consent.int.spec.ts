import { createElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CookieConsent from '@/components/shared/CookieConsent'
import { ANALYTICS_CONSENT_COOKIE, googleAnalyticsBootstrap } from '@/lib/analytics'

const denied = {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
}
const analyticsGranted = { ...denied, analytics_storage: 'granted' }
const gaId = 'G-8TXQH76GDK'
const gaConfig = ['config', gaId]

const { analytics, speedInsights } = vi.hoisted(() => ({
  analytics: vi.fn(),
  speedInsights: vi.fn(),
}))
vi.mock('@vercel/analytics/next', () => ({ Analytics: analytics }))
vi.mock('@vercel/speed-insights/next', () => ({ SpeedInsights: speedInsights }))

function bootstrap(cookie: string) {
  const fakeWindow: { dataLayer?: IArguments[] } = {}
  new Function('window', 'document', googleAnalyticsBootstrap(gaId))(fakeWindow, { cookie })
  return fakeWindow.dataLayer?.map((command) => Array.from(command))
}

describe('site analytics consent', () => {
  afterEach(() => {
    cleanup()
    document.cookie = `${ANALYTICS_CONSENT_COOKIE}=; Max-Age=0; Path=/`
    localStorage.removeItem(ANALYTICS_CONSENT_COOKIE)
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('denies all four signals before configuring the tag on a new visit', () => {
    expect(bootstrap('')).toEqual([
      ['consent', 'default', denied],
      ['js', expect.any(Date)],
      gaConfig,
    ])
  })

  it.each([
    [true, analyticsGranted],
    [false, denied],
  ])('restores a stored consent choice of %s before configuring the tag', (choice, settings) => {
    expect(bootstrap(`other=1; ${ANALYTICS_CONSENT_COOKIE}=${choice}; another=1`)).toEqual([
      ['consent', 'default', denied],
      ['consent', 'update', settings],
      ['js', expect.any(Date)],
      gaConfig,
    ])
  })

  it('loads Vercel only after acceptance and drops its events after revocation', () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    render(createElement(CookieConsent))

    expect(analytics).not.toHaveBeenCalled()
    expect(speedInsights).not.toHaveBeenCalled()

    const openSettings = () =>
      fireEvent.click(screen.getByRole('button', { name: 'Cookie settings' }))
    openSettings()
    fireEvent.click(screen.getByRole('button', { name: 'Accept analytics' }))
    expect(gtag).toHaveBeenLastCalledWith('consent', 'update', analyticsGranted)
    expect(document.cookie).toContain(`${ANALYTICS_CONSENT_COOKIE}=true`)

    const filters = [analytics, speedInsights].map(
      (insights) => insights.mock.calls[0][0].beforeSend,
    )
    const event = { type: 'pageview' }
    for (const filter of filters) expect(filter(event)).toBe(event)

    openSettings()
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }))
    expect(gtag).toHaveBeenLastCalledWith('consent', 'update', denied)
    expect(document.cookie).toContain(`${ANALYTICS_CONSENT_COOKIE}=false`)
    expect(localStorage.getItem(ANALYTICS_CONSENT_COOKIE)).toMatch(/^false:/)
    for (const filter of filters) expect(filter(event)).toBeNull()
  })

  it('updates GA and Vercel when consent changes in another tab', () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    render(createElement(CookieConsent))
    expect(analytics).not.toHaveBeenCalled()

    function syncConsent(choice: boolean) {
      document.cookie = `${ANALYTICS_CONSENT_COOKIE}=${choice}; Path=/`
      fireEvent(
        window,
        new StorageEvent('storage', {
          key: ANALYTICS_CONSENT_COOKIE,
          storageArea: localStorage,
          newValue: `${choice}:1`,
        }),
      )
    }

    syncConsent(true)
    expect(gtag).toHaveBeenLastCalledWith('consent', 'update', analyticsGranted)
    const filters = [analytics, speedInsights].map(
      (insights) => insights.mock.calls[0][0].beforeSend,
    )
    const event = { type: 'pageview' }
    for (const filter of filters) expect(filter(event)).toBe(event)

    syncConsent(false)
    expect(gtag).toHaveBeenLastCalledWith('consent', 'update', denied)
    for (const filter of filters) expect(filter(event)).toBeNull()
  })
})
