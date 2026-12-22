import { getNavigation } from '@/lib/getGlobals'
import NavClient, { type NavItem } from './NavClient'

const INDUSTRY_LINKS = [
  { label: 'Nonprofit', link: '/industries/nonprofit' },
  { label: 'Oil & Gas', link: '/industries/oil-gas' },
]

const FALLBACK_NAV = [
  { label: 'Solutions', link: '/solutions', children: [] },
  { label: 'Use Cases', link: '/use-cases', children: [] },
  {
    label: 'Industries',
    link: '/industries/oil-gas',
    children: INDUSTRY_LINKS,
  },
  {
    label: 'Resources',
    link: '/resources',
    children: [
      { label: 'AI Governance Guide', link: '/resources/ai-governance-guide' },
      { label: 'Agentic AI Tools', link: '/resources/agentic-ai-tools' },
    ],
  },
  { label: 'Blog', link: '/blog', children: [] },
]

// Children that should always appear for specific nav labels, regardless of DB state.
// This ensures dropdown items are visible even when the Payload global hasn't been updated.
const REQUIRED_CHILDREN = new Map([
  ['Industries', INDUSTRY_LINKS],
  [
    'Resources',
    [
      { label: 'AI Governance Guide', link: '/resources/ai-governance-guide' },
      { label: 'Agentic AI Tools', link: '/resources/agentic-ai-tools' },
    ],
  ],
])

const FALLBACK_CTA = { label: 'Get Started', link: '/contact', variant: 'primary' as const }

export default async function Nav() {
  let nav
  try {
    nav = await getNavigation()
  } catch {
    nav = null
  }

  const configuredNav: NavItem[] = nav?.mainNav?.length ? nav.mainNav : FALLBACK_NAV
  const mainNav = configuredNav.map((item) => {
    const required = REQUIRED_CHILDREN.get(item.label)
    if (!required) return item

    const children = item.children ?? []
    const missing = required.filter(({ link }) => !children.some((child) => child.link === link))
    return missing.length ? { ...item, children: [...children, ...missing] } : item
  })

  const ctaButton = nav?.ctaButton ?? FALLBACK_CTA

  return <NavClient mainNav={mainNav} ctaButton={ctaButton} />
}
