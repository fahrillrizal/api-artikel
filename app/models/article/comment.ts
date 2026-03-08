import { DateTime } from 'luxon'
import { BaseModel, beforeFetch, beforeFind, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Account from '#models/user/account'
import Article from '#models/article/article'

export default class comment extends BaseModel {
  public static softDelete = true

  @column({ isPrimary: true })
  declare id: number

  @column({ serializeAs: 'user_id' })
  declare user_id: string

  @column({ serializeAs: 'article_id' })
  declare article_id: number

  @column({ serializeAs: 'comment' })
  declare body: string

  @column.dateTime({ autoCreate: true, serializeAs: 'created_at' })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, serializeAs: 'updated_at' })
  declare updated_at: DateTime

  @column.dateTime({ serializeAs: 'deleted_at' })
  declare deleted_at: DateTime

  static table = 'comment'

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

  @belongsTo(() => Article, { foreignKey: 'article_id' })
  declare article: BelongsTo<typeof Article>
}