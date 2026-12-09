/**
 * Creates or updates a blog post on develom.com from a Markdown file.
 *
 *   BLOG_API_URL=https://develom.com BLOG_API_KEY=... \
 *     npx tsx scripts/publish-blog-post.ts content/blog/<slug>.md [--publish] [--dry-run]
 *
 * Saves a draft by default; pass --publish to make it live. Matching is by slug,
 * so re-running the same file updates the existing post instead of duplicating it.
 */
import { readFile } from 'node:fs/promises'
import { parseBlogPostFile } from '../src/lib/blogPostFile'
import { publishBlogPost } from '../src/lib/blogPublisher'

async function run() {
  const args = process.argv.slice(2)
  const file = args.find((arg) => !arg.startsWith('--'))
  const apiKey = process.env.BLOG_API_KEY
  if (!file) throw new Error('Usage: publish-blog-post.ts <file.md> [--publish] [--dry-run]')
  if (!apiKey) throw new Error('Set BLOG_API_KEY to a CMS user API key (Users → API Key)')

  const post = parseBlogPostFile(await readFile(file, 'utf8'))
  const result = await publishBlogPost(post, {
    baseUrl: process.env.BLOG_API_URL ?? 'http://localhost:3000',
    apiKey,
    mode: args.includes('--publish') ? 'published' : 'draft',
    dryRun: args.includes('--dry-run'),
  })

  console.log(`${result.action}: "${post.title}" (${result.status})`)
  if (result.adminUrl) console.log(`admin:  ${result.adminUrl}`)
  console.log(
    `page:   ${result.previewUrl}${result.status === 'draft' ? ' (live after --publish)' : ''}`,
  )
}

run().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
