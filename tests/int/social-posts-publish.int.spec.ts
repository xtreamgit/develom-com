// @vitest-environment node
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { NextRequest } from 'next/server'

import { describe, it, beforeAll, afterAll, expect } from 'vitest'

import { POST } from '@/app/api/social-posts/publish/[id]/route'

const password = 'publish-route-test-pw'
const users = {
  viewer: { name: 'Publish Viewer', email: 'publish-viewer@test.local', role: 'viewer' as const },
  editor: { name: 'Publish Editor', email: 'publish-editor@test.local', role: 'editor' as const },
}

let payload: Payload
const tokens: Record<keyof typeof users, string> = { viewer: '', editor: '' }
const postIds: (number | string)[] = []

const createPendingPost = async () => {
  const post = await payload.create({
    collection: 'social-posts',
    data: {
      postTitle: 'Publish route test',
      platform: 'linkedin',
      status: 'pending-review',
      postText: 'Hello',
    },
  })
  postIds.push(post.id)
  return post.id
}

const publish = (id: number | string, token: string) =>
  POST(
    new NextRequest(`http://localhost/api/social-posts/publish/${id}`, {
      method: 'POST',
      headers: { Authorization: `JWT ${token}` },
    }),
    { params: Promise.resolve({ id: String(id) }) },
  )

const cleanup = async () => {
  await payload.delete({
    collection: 'users',
    where: { email: { in: Object.values(users).map((u) => u.email) } },
  })
}

describe('POST /api/social-posts/publish/[id]', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await cleanup()
    for (const key of Object.keys(users) as (keyof typeof users)[]) {
      await payload.create({ collection: 'users', data: { ...users[key], password } })
      const { token } = await payload.login({
        collection: 'users',
        data: { email: users[key].email, password },
      })
      tokens[key] = token as string
    }
  })

  afterAll(async () => {
    if (postIds.length) {
      await payload.delete({ collection: 'social-posts', where: { id: { in: postIds } } })
    }
    await cleanup()
  })

  it('rejects approval by a viewer and leaves the post unchanged', async () => {
    const id = await createPendingPost()

    const res = await publish(id, tokens.viewer)

    expect(res.status).toBe(403)
    const post = await payload.findByID({ collection: 'social-posts', id })
    expect(post.status).toBe('pending-review')
    expect(post.notifiedAt).toBeFalsy()
  })

  it('lets an editor approve the post', async () => {
    const id = await createPendingPost()

    const res = await publish(id, tokens.editor)

    expect(res.status).toBe(200)
    const post = await payload.findByID({ collection: 'social-posts', id })
    expect(post.status).toBe('approved')
    expect(post.notifiedAt).toBeTruthy()
  })
})
