// @vitest-environment node
import {
  buildEditorState,
  type SerializedTableCellNode,
  type SerializedTableNode,
  type SerializedTableRowNode,
  upgradeLexicalData,
} from '@payloadcms/richtext-lexical'
import type { Payload } from 'payload'
import { expect, it, vi } from 'vitest'
import configPromise from '@/payload.config'

it('round-trips a Lexical JSON table through the Blog Posts body editor', async () => {
  const config = await configPromise
  const collection = config.collections.find(({ slug }) => slug === 'blog-posts')!
  const element = { direction: null, format: '' as const, indent: 0, version: 1 }
  const table: SerializedTableNode<SerializedTableRowNode<SerializedTableCellNode>> = {
    ...element,
    type: 'table',
    children: [
      {
        ...element,
        type: 'tablerow',
        children: ['Annex III', '2 December 2027'].map((text) => ({
          ...element,
          type: 'tablecell',
          backgroundColor: null,
          colSpan: 1,
          headerState: 1,
          rowSpan: 1,
          children: buildEditorState({ text }).root.children,
        })),
      },
    ],
  }
  const body = { root: { ...buildEditorState({}).root, children: [table] } }
  const update = vi.fn()

  await upgradeLexicalData({
    payload: {
      config: { ...config, collections: [collection], globals: [] },
      count: vi.fn().mockResolvedValue({ totalDocs: 1 }),
      find: vi.fn().mockResolvedValue({ docs: [{ id: 1, body: structuredClone(body) }] }),
      update,
    } as unknown as Payload,
  })

  expect(update).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ collection: 'blog-posts', id: 1, data: { id: 1, body } }),
  )
})
