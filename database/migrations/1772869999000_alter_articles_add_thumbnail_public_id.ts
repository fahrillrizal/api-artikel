import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'articles'

  async up() {
    await this.db.rawQuery(
      'ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "thumbnail_public_id" varchar(255)'
    )

    await this.db.rawQuery('ALTER TABLE "articles" ALTER COLUMN "thumbnail_url" DROP NOT NULL')
  }

  async down() {
    await this.db.rawQuery('ALTER TABLE "articles" DROP COLUMN IF EXISTS "thumbnail_public_id"')
    await this.db.rawQuery('ALTER TABLE "articles" ALTER COLUMN "thumbnail_url" SET NOT NULL')
  }
}
