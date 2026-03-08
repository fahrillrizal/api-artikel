import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, beforeFetch, beforeFind, belongsTo, column } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import Role from '#models/user/role'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

const AuthFinder = withAuthFinder(() => hash.use('bcrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class account extends compose(BaseModel, AuthFinder) {
  public static softDelete = true

  @column({ isPrimary: true })
  declare id: string

  @column({ serializeAs: 'urole_id' })
  declare urole_id: string

  @column()
  declare username: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare email: string

  @column({ serializeAs: 'google_id' })
  declare google_id: string

  @column()
  declare fullname: string

  @column({
    serialize: (value: string | null) => {
      if (!value) return null

      return `${process.env.S3_URL}/${value}`
    },
  })
  declare avatar: string | null

  @column({ serializeAs: 'is_ban' })
  declare is_ban: boolean

  @column.dateTime({ autoCreate: true, serializeAs: 'created_at' })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, serializeAs: 'updated_at' })
  declare updated_at: DateTime

  @column.dateTime({ serializeAs: 'deleted_at' })
  declare deleted_at: DateTime

  static accessTokens = DbAccessTokensProvider.forModel(account, {
    table: 'user.auth_access_tokens',
  })

  @beforeFind()
  public static findWithoutSoftDeletes(query: any) {
    query.whereNull('deleted_at')
  }

  @beforeFetch()
  public static fetchWithoutSoftDeletes(query: any) {
    query.whereNull('deleted_at')
  }

  static table = 'user.account'

  @belongsTo(() => Role, {
    foreignKey: 'urole_id',
  })
  declare role: BelongsTo<typeof Role>
}
