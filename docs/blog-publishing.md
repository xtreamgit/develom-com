# Publishing blog posts

Blog posts live in the Payload `blog-posts` collection and render at `/blog/<slug>`.
Posts are kept as Markdown files in `content/blog/` and pushed to the CMS with
`scripts/publish-blog-post.ts`, which talks to Payload's REST API with a user API key.

## One-time setup

1. In the CMS admin, open **Users** → the account posts should be credited to
   (its name is shown as the author) → tick **Enable API Key** → copy the key → **Save**.
   The account needs the admin, editor or author role.
2. Make sure the tag and category slugs you use exist under **Taxonomy** (the script never creates them).

## Writing a post

Create `content/blog/<slug>.md`:

```md
---
title: 'Post title'
slug: post-title
date: 2026-12-08
excerpt: One or two sentences shown on the blog index and in link previews.
tags: [automation, security]
category: ai-ml
---

Markdown body: headings, lists, links, `code`.
```

`title`, `slug`, `date`, `excerpt` and at least one tag are required; `category` is optional.

## Pushing it

```sh
export BLOG_API_URL=https://develom.com BLOG_API_KEY=<key>
npx tsx scripts/publish-blog-post.ts content/blog/<slug>.md --dry-run   # checks tags/category, writes nothing
npx tsx scripts/publish-blog-post.ts content/blog/<slug>.md             # saves a draft (not public)
npx tsx scripts/publish-blog-post.ts content/blog/<slug>.md --publish   # makes it live
```

The script matches posts by slug, so re-running it updates the post instead of creating a duplicate.
Review a draft in the admin (the script prints its link) before publishing. A featured image can be
added in the admin; without one the page uses the default social image.
