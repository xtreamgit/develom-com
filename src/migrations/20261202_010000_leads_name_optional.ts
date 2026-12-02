import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-vercel-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "leads" ALTER COLUMN "name" DROP NOT NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "leads" SET "name" = '' WHERE "name" IS NULL;
    ALTER TABLE "leads" ALTER COLUMN "name" SET NOT NULL;
  `)
}
