import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'account'
  protected schemaName = 'user'

  async up() {
    this.schema.withSchema(this.schemaName).createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('uuid_generate_v4()'))
      table.uuid('urole_id').notNullable().references('id').inTable('user.role').onDelete('CASCADE')
      table.string('username', 100).notNullable().unique()
      table.string('password', 255).notNullable()
      table.string('email', 255).notNullable().unique()
      table.string('google_id', 255).nullable()
      table.string('fullname', 255).nullable()
      table.string('avatar', 255).nullable()
      table.boolean('is_ban').defaultTo(false)
      table.timestamp('created_at', { useTz: true }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()
      table.timestamp('deleted_at', { useTz: true }).nullable()
    })
  }

  async down() {
    this.schema.withSchema(this.schemaName).dropTable(this.tableName)
  }
}
