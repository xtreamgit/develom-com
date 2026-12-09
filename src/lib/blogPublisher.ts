import type { BlogPostFile } from './blogPostFile'

export type PublishMode = 'draft' | 'published'

export interface PublishOptions {
  baseUrl: string
  apiKey: string
  mode: PublishMode
  dryRun?: boolean
  fetchImpl?: typeof fetch
}

export interface PublishResult {
  action: 'created' | 'updated' | 'dry-run'
  id?: number | string
  slug: string
  status: PublishMode
  previewUrl: string
  adminUrl?: string
}

interface Doc {
  id: number | string
  slug: string
}

export async function publishBlogPost(
  post: BlogPostFile,
  { baseUrl, apiKey, mode, dryRun = false, fetchImpl = fetch }: PublishOptions,
): Promise<PublishResult> {
  const base = baseUrl.replace(/\/+$/, '')

  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetchImpl(`${base}/api/${path}`, {
      method,
      headers: {
        Authorization: `users API-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      const messages = (json as { errors?: { message?: string }[] }).errors
        ?.map((e) => e.message)
        .filter(Boolean)
        .join('; ')
      throw new Error(
        `${method} /api/${path} failed (${res.status}): ${messages || res.statusText}`,
      )
    }
    return json as T
  }

  async function idsForSlugs(collection: 'tags' | 'categories', slugs: string[]) {
    const params = new URLSearchParams({ depth: '0', limit: String(slugs.length) })
    slugs.forEach((slug, i) => params.append(`where[slug][in][${i}]`, slug))
    const { docs } = await request<{ docs: Doc[] }>('GET', `${collection}?${params}`)
    const missing = slugs.filter((slug) => !docs.some((doc) => doc.slug === slug))
    if (missing.length > 0) {
      throw new Error(
        `Unknown ${collection} slug(s): ${missing.join(', ')}. Create them in the CMS first.`,
      )
    }
    return slugs.map((slug) => docs.find((doc) => doc.slug === slug)!.id)
  }

  const tags = await idsForSlugs('tags', post.tags)
  const category = post.category ? (await idsForSlugs('categories', [post.category]))[0] : undefined

  const existingParams = new URLSearchParams({
    'where[slug][equals]': post.slug,
    draft: 'true',
    depth: '0',
    limit: '1',
  })
  const { docs: existing } = await request<{ docs: Doc[] }>('GET', `blog-posts?${existingParams}`)

  const data = {
    title: post.title,
    slug: post.slug,
    date: post.date,
    excerpt: post.excerpt,
    tags,
    ...(category !== undefined && { category }),
    body: post.body,
    _status: mode,
  }

  const previewUrl = `${base}/blog/${post.slug}`
  if (dryRun)
    return { action: 'dry-run', id: existing[0]?.id, slug: post.slug, status: mode, previewUrl }

  const draftQuery = mode === 'draft' ? '?draft=true' : ''
  const { doc } = existing[0]
    ? await request<{ doc: Doc }>('PATCH', `blog-posts/${existing[0].id}${draftQuery}`, data)
    : await request<{ doc: Doc }>('POST', `blog-posts${draftQuery}`, data)

  return {
    action: existing[0] ? 'updated' : 'created',
    id: doc.id,
    slug: doc.slug,
    status: mode,
    previewUrl,
    adminUrl: `${base}/admin/collections/blog-posts/${doc.id}`,
  }
}
