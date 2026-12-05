import { MigrateUpArgs, sql } from '@payloadcms/db-vercel-postgres'

// A dev-mode schema push records a batch -1 row in payload_migrations; while it
// exists, every `payload migrate` stops on a data-loss confirmation prompt.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "payload_migrations" WHERE "batch" = -1;
  `)
}

// The marker only records a past dev push, so there is nothing to restore.
export async function down(): Promise<void> {}
