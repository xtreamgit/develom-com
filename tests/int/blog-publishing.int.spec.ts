// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { parseBlogPostFile } from '@/lib/blogPostFile'
import { publishBlogPost } from '@/lib/blogPublisher'

const source = `---
title: "Hello: World"
slug: hello-world
date: 2026-12-08
excerpt: A short summary.
tags: [automation, security]
category: ai-ml
---

## Heading

Body text.
`

describe('parseBlogPostFile', () => {
  it('reads frontmatter and the Markdown body', () => {
    expect(parseBlogPostFile(source)).toEqual({
      title: 'Hello: World',
      slug: 'hello-world',
      date: '2026-12-08T00:00:00.000Z',
      excerpt: 'A short summary.',
      tags: ['automation', 'security'],
      category: 'ai-ml',
      body: '## Heading\n\nBody text.',
    })
  })

  it('rejects files missing required fields', () => {
    expect(() => parseBlogPostFile('---\ntitle: x\n---\nbody')).toThrow(
      'Missing frontmatter fields: slug, date, excerpt, tags',
    )
  })

  it('rejects slugs the CMS would rewrite', () => {
    expect(() =>
      parseBlogPostFile(source.replace('slug: hello-world', 'slug: Hello World')),
    ).toThrow('Invalid slug: "Hello World"')
  })

  it('rejects dates that do not exist', () => {
    expect(() => parseBlogPostFile(source.replace('2026-12-08', '2026-02-30'))).toThrow(
      'Invalid date: "2026-02-30"',
    )
    expect(() => parseBlogPostFile(source.replace('2026-12-08', '2026-13-45'))).toThrow(
      'Invalid date: "2026-13-45"',
    )
  })

  it('accepts any slug the CMS stores unchanged', () => {
    expect(parseBlogPostFile(source.replace('slug: hello-world', 'slug: release_notes')).slug).toBe(
      'release_notes',
    )
  })

  it('rejects files without frontmatter', () => {
    expect(() => parseBlogPostFile('# Just markdown')).toThrow('frontmatter')
  })

  it('parses every post in content/blog', () => {
    const post = parseBlogPostFile(
      readFileSync('content/blog/per-agent-email-with-migadu.md', 'utf8'),
    )
    expect(post.slug).toBe('per-agent-email-with-migadu')
    expect(post.tags).toEqual(['automation', 'security'])
  })
})

function fakeCms(existing: { id: number; slug: string }[] = []) {
  const calls: { method: string; url: string; body?: any; auth?: string }[] = []
  const fetchImpl = vi.fn(async (url: string, init: RequestInit) => {
    const method = init.method ?? 'GET'
    calls.push({
      method,
      url,
      body: init.body ? JSON.parse(init.body as string) : undefined,
      auth: (init.headers as Record<string, string>).Authorization,
    })
    const path = new URL(url).pathname
    let json: unknown
    if (path === '/api/tags')
      json = {
        docs: [
          { id: 1, slug: 'automation' },
          { id: 2, slug: 'security' },
        ],
      }
    else if (path === '/api/categories') json = { docs: [{ id: 7, slug: 'ai-ml' }] }
    else if (method === 'GET') json = { docs: existing }
    else json = { doc: { id: existing[0]?.id ?? 42, slug: 'hello-world' } }
    return new Response(JSON.stringify(json), { status: 200 })
  })
  return { calls, fetchImpl: fetchImpl as unknown as typeof fetch }
}

describe('publishBlogPost', () => {
  const post = parseBlogPostFile(source)

  it('creates a draft with resolved tag and category ids', async () => {
    const { calls, fetchImpl } = fakeCms()
    const result = await publishBlogPost(post, {
      baseUrl: 'http://cms.test/',
      apiKey: 'key',
      mode: 'draft',
      fetchImpl,
    })

    const write = calls.at(-1)!
    expect(write.method).toBe('POST')
    expect(write.url).toBe('http://cms.test/api/blog-posts?draft=true')
    expect(write.auth).toBe('users API-Key key')
    expect(write.body).toMatchObject({ tags: [1, 2], category: 7, _status: 'draft' })
    expect(result).toMatchObject({ action: 'created', id: 42, status: 'draft' })
  })

  it('updates the existing post with the same slug when publishing', async () => {
    const { calls, fetchImpl } = fakeCms([{ id: 5, slug: 'hello-world' }])
    const result = await publishBlogPost(post, {
      baseUrl: 'http://cms.test',
      apiKey: 'key',
      mode: 'published',
      fetchImpl,
    })

    const write = calls.at(-1)!
    expect(write.method).toBe('PATCH')
    expect(write.url).toBe('http://cms.test/api/blog-posts/5')
    expect(write.body._status).toBe('published')
    expect(result.action).toBe('updated')
  })

  it('clears the category when the file no longer has one', async () => {
    const { calls, fetchImpl } = fakeCms([{ id: 5, slug: 'hello-world' }])
    await publishBlogPost(
      { ...post, category: undefined },
      { baseUrl: 'http://cms.test', apiKey: 'key', mode: 'published', fetchImpl },
    )
    expect(calls.at(-1)!.body.category).toBeNull()
  })

  it('writes nothing on a dry run', async () => {
    const { calls, fetchImpl } = fakeCms()
    await publishBlogPost(post, {
      baseUrl: 'http://cms.test',
      apiKey: 'key',
      mode: 'draft',
      dryRun: true,
      fetchImpl,
    })
    expect(calls.every((call) => call.method === 'GET')).toBe(true)
  })

  it('fails on tag slugs the CMS does not have', async () => {
    const { fetchImpl } = fakeCms()
    await expect(
      publishBlogPost(
        { ...post, tags: ['automation', 'nope'] },
        { baseUrl: 'http://cms.test', apiKey: 'key', mode: 'draft', fetchImpl },
      ),
    ).rejects.toThrow('Unknown tags slug(s): nope')
  })
})
