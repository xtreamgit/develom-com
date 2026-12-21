import type { Metadata } from 'next'

export const DEFAULT_SOCIAL_IMAGE = '/og-home.png'

interface WebsiteMetadataOptions {
  path: `/${string}`
  title: string
  description: string
  socialDescription?: string
}

export function websiteMetadata({
  path,
  title,
  description,
  socialDescription = description,
}: WebsiteMetadataOptions): Metadata {
  const url = `https://develom.com${path}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: socialDescription,
      url,
      siteName: 'Develom',
      type: 'website',
      images: [{ url: DEFAULT_SOCIAL_IMAGE, width: 1200, height: 630, alt: 'Develom' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: socialDescription,
      images: [{ url: DEFAULT_SOCIAL_IMAGE, alt: 'Develom' }],
    },
  }
}
