import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'role'
  protected schemaName = 'user'

  async up() {
    await this.db.rawQuery(`CREATE SCHEMA IF NOT EXISTS "${this.schemaName}";`)
    await this.db.rawQuery('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";')
    this.schema.withSchema(this.schemaName).createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('uuid_generate_v4()'))
      table.string('code', 50).notNullable()
      table.string('name', 255).notNullable()
      table.timestamp('created_at', { useTz: true }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).defaultTo(this.now())
    })
  }

  async down() {
    this.schema.withSchema(this.schemaName).dropTable(this.tableName)
  }
}
