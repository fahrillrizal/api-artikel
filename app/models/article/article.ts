import { DateTime } from 'luxon'
import { BaseModel, beforeFetch, beforeFind, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Account from '#models/user/account'
import Comment from '#models/article/comment'

export default class article extends BaseModel {
  public static softDeletes = true

  @column({ isPrimary: true })
  declare id: string

  @column({ serializeAs: 'user_id' })
  declare user_id: string

  @column()
  declare title: string

  @column()
  declare slug: string

  @column()
  declare content: string

  @column({ serializeAs: 'thumbnail_url' })
  declare thumbnail_url: string | null

  @column({ serializeAs: 'thumbnail_public_id' })
  declare thumbnail_public_id: string | null

  @column({ serializeAs: 'is_published' })
  declare is_published: boolean

  @column.dateTime({ autoCreate: true, serializeAs: 'created_at' })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, serializeAs: 'updated_at' })
  declare updated_at: DateTime

  @column.dateTime({ serializeAs: 'deleted_at' })
  declare deleted_at: DateTime

  static table = 'articles'

  @beforeFind()
  public static findWithoutSoftDeletes(query: any) {
    query.whereNull('deleted_at')
  }

  @beforeFetch()
  public static fetchWithoutSoftDeletes(query: any) {
    query.whereNull('deleted_at')
  }

  @belongsTo(() => Account, { foreignKey: 'user_id' })
  declare user: BelongsTo<typeof Account>

  @hasMany(() => Comment, { foreignKey: 'article_id' })
  declare comments: HasMany<typeof Comment>
}
