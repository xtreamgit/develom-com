// @vitest-environment node
import { convertLexicalToMarkdown, editorConfigFactory } from '@payloadcms/richtext-lexical'
import type { PayloadRequest } from 'payload'
import { expect, it } from 'vitest'
import configPromise from '@/payload.config'

it('imports Markdown tables into the Blog Posts editor without losing existing rich text features', async () => {
  const config = await configPromise
  const collection = config.collections.find(({ slug }) => slug === 'blog-posts')!
  const body = collection.fields.find((field) => field.type === 'richText' && field.name === 'body')
  if (body?.type !== 'richText') throw new Error('Missing Blog Posts body field')
  const data = {
    body: '## Deadlines\n\n| Obligation | Date |\n| --- | --- |\n| Annex III | **2 December 2027** |',
  }
  const normalize = collection.hooks?.beforeValidate?.[0]
  if (!normalize) throw new Error('Missing Blog Posts Markdown conversion hook')

  const result = await normalize({
    collection,
    context: {},
    data,
    operation: 'create',
    req: { payload: { config } } as PayloadRequest,
  })

  expect(result.body.root.children.map(({ type }: { type: string }) => type)).toEqual([
    'heading',
    'table',
  ])
  const markdown = convertLexicalToMarkdown({
    data: result.body,
    editorConfig: editorConfigFactory.fromField({ field: body }),
  })
  expect(markdown).toContain('## Deadlines')
  expect(markdown).toContain('| Annex III | **2 December 2027** |')
})
