import { websiteMetadata } from '@/lib/websiteMetadata'
import PricingClient from './PricingClient'

export const metadata = websiteMetadata({
  path: '/pricing',
  title: 'Platform Pricing — Develom',
  description:
    "Provision AI solutions for your clients through Develom's partner platform. Transparent pricing, 14-day free trial, cancel any time.",
})

export default function PricingPage() {
  return <PricingClient />
}
