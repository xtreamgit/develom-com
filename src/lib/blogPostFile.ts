import { slugify } from './slugify'

export interface BlogPostFile {
  title: string
  slug: string
  date: string
  excerpt: string
  tags: string[]
  category?: string
  body: string
}

const REQUIRED_FIELDS = ['title', 'slug', 'date', 'excerpt', 'tags'] as const

function unquote(value: string): string {
  const match = value.match(/^(["'])(.*)\1$/)
  return match ? match[2] : value
}

function parseList(value: string): string[] {
  const inner = value.replace(/^\[|\]$/g, '')
  return inner
    .split(',')
    .map((item) => unquote(item.trim()))
    .filter(Boolean)
}

/**
 * Parses a blog post written as Markdown with a simple `key: value` frontmatter block.
 * `tags` is a list of tag slugs (`[automation, security]` or `automation, security`);
 * `category` is a single category slug.
 */
export function parseBlogPostFile(source: string): BlogPostFile {
  const match = source.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) throw new Error('Blog post file must start with a --- frontmatter block')

  const [, frontmatter, body] = match
  const fields: Record<string, string> = {}
  for (const line of frontmatter.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const separator = line.indexOf(':')
    if (separator === -1) throw new Error(`Invalid frontmatter line: "${line}"`)
    fields[line.slice(0, separator).trim()] = unquote(line.slice(separator + 1).trim())
  }

  const missing = REQUIRED_FIELDS.filter((field) => !fields[field])
  if (missing.length > 0) throw new Error(`Missing frontmatter fields: ${missing.join(', ')}`)

  if (slugify(fields.slug) !== fields.slug) {
    throw new Error(
      `Invalid slug: "${fields.slug}" (the CMS would save it as "${slugify(fields.slug)}")`,
    )
  }

  const date = new Date(`${fields.date}T00:00:00.000Z`)
  const isRealDate =
    /^\d{4}-\d{2}-\d{2}$/.test(fields.date) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === fields.date
  if (!isRealDate) {
    throw new Error(`Invalid date: "${fields.date}" (use a real YYYY-MM-DD date)`)
  }

  const tags = parseList(fields.tags)
  if (tags.length === 0) throw new Error('At least one tag slug is required')

  if (!body.trim()) throw new Error('Blog post body is empty')

  return {
    title: fields.title,
    slug: fields.slug,
    date: date.toISOString(),
    excerpt: fields.excerpt,
    tags,
    category: fields.category || undefined,
    body: body.trim(),
  }
}
