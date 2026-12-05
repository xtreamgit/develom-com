// @vitest-environment node
import { getPayload, Payload } from 'payload'
import { sql } from '@payloadcms/db-vercel-postgres'
import config from '@/payload.config'
import { migrations } from '@/migrations'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const MIGRATION_NAME = '20261205_000000_clear_dev_push_marker'

let payload: Payload

const devMarkers = async () =>
  (
    await payload.db.drizzle.execute(
      sql`SELECT "name" FROM "payload_migrations" WHERE "batch" = -1`,
    )
  ).rows

describe(MIGRATION_NAME, () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    await payload.db.drizzle.execute(
      sql`DELETE FROM "payload_migrations" WHERE "name" = 'swf-test-migration'`,
    )
  })

  it('removes the dev-push marker that makes `payload migrate` prompt', async () => {
    // Payload's dev-mode schema push (also run by getPayload in tests) writes this marker.
    if ((await devMarkers()).length === 0) {
      await payload.db.drizzle.execute(
        sql`INSERT INTO "payload_migrations" ("name", "batch") VALUES ('dev', -1)`,
      )
    }
    await payload.db.drizzle.execute(
      sql`INSERT INTO "payload_migrations" ("name", "batch") VALUES ('swf-test-migration', 1)`,
    )
    expect((await devMarkers()).length).toBeGreaterThan(0)

    const migration = migrations.find(({ name }) => name === MIGRATION_NAME)
    expect(migration, `${MIGRATION_NAME} is registered in src/migrations/index.ts`).toBeDefined()
    await migration!.up({ db: payload.db.drizzle, payload, req: {} as never })

    expect(await devMarkers()).toHaveLength(0)
    const { totalDocs } = await payload.count({
      collection: 'payload-migrations',
      where: { name: { equals: 'swf-test-migration' } },
    })
    expect(totalDocs).toBe(1)
  })
})
