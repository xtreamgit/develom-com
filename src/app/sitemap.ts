import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { resources } from '@/lib/resources'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let blogEntries: MetadataRoute.Sitemap = []

  try {
    const payload = await getPayload({ config })
    const posts = await payload.find({
      collection: 'blog-posts',
      where: { _status: { equals: 'published' } },
      limit: 100,
    })

    blogEntries = posts.docs.map((post) => ({
      url: `https://develom.com/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } catch {
    /* DB may not be migrated yet */
  }

  return [
    { url: 'https://develom.com', changeFrequency: 'weekly', priority: 1.0 },
    { url: 'https://develom.com/services', changeFrequency: 'monthly', priority: 0.9 },
    { url: 'https://develom.com/solutions', changeFrequency: 'monthly', priority: 0.9 },
    { url: 'https://develom.com/use-cases', changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://develom.com/about', changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://develom.com/portfolio', changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://develom.com/pricing', changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://develom.com/industries/nonprofit', changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://develom.com/industries/oil-gas', changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://develom.com/industries/healthcare', changeFrequency: 'monthly', priority: 0.7 },
    {
      url: 'https://develom.com/industries/financial-services',
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    { url: 'https://develom.com/industries/insurance', changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://develom.com/industries/legal', changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://develom.com/ai-solution-finder', changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://develom.com/resources', changeFrequency: 'monthly', priority: 0.8 },
    ...resources.map(({ href }) => ({
      url: `https://develom.com${href}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: 'https://develom.com/blog', changeFrequency: 'weekly', priority: 0.8 },
    { url: 'https://develom.com/contact', changeFrequency: 'yearly', priority: 0.7 },
    { url: 'https://develom.com/trust', changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://develom.com/pilot', changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://develom.com/privacy-policy', changeFrequency: 'yearly', priority: 0.4 },
    { url: 'https://develom.com/terms', changeFrequency: 'yearly', priority: 0.4 },
    ...blogEntries,
  ]
}
