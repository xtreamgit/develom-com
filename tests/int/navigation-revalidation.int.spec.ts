// @vitest-environment node

import { revalidatePath } from 'next/cache'
import { beforeEach, expect, it, vi } from 'vitest'
import { Navigation } from '@/globals/Navigation'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const afterChange = Navigation.hooks!.afterChange![0]
const revalidate = vi.mocked(revalidatePath)
const doc = { id: 1, mainNav: [{ label: 'About', link: '/about' }] }

function saveNavigation(
  context: Parameters<typeof afterChange>[0]['context'] = {},
  savedDoc = doc,
) {
  return afterChange({ doc: savedDoc, context } as Parameters<typeof afterChange>[0])
}

beforeEach(() => {
  revalidate.mockReset()
})

it('invalidates the shared public layout on save', () => {
  expect(saveNavigation()).toBe(doc)
  expect(revalidate).toHaveBeenCalledExactlyOnceWith('/(site)', 'layout')
})

it('invalidates the layout when the menu is cleared', () => {
  const emptyMenu = { id: 1, mainNav: [] }
  expect(saveNavigation({}, emptyMenu)).toBe(emptyMenu)
  expect(revalidate).toHaveBeenCalledExactlyOnceWith('/(site)', 'layout')
})

it('skips Next.js revalidation for CLI writes that explicitly opt out', () => {
  expect(saveNavigation({ disableRevalidate: true })).toBe(doc)
  expect(revalidate).not.toHaveBeenCalled()
})

it('does not hide unexpected revalidation errors', () => {
  const error = new Error('revalidation failed')
  revalidate.mockImplementationOnce(() => {
    throw error
  })
  expect(() => saveNavigation()).toThrow(error)
})
