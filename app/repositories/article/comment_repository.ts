import BaseRepository from '#base/repositories/base_repository'
import Comment from '#models/article/comment'

export default class commentRepository extends BaseRepository {
  constructor() {
    super(Comment)
  }

  async findById(id: number) {
    try {
      return await Comment.query()
        .where('id', id)
        .whereNull('deleted_at')
        .preload('user')
        .first()
    } catch (error) {
      throw error
    }
  }

  async findByArticleId(articleId: number, page: number, limit: number) {
    try {
      return await Comment.query()
        .where('article_id', articleId)
        .whereNull('deleted_at')
        .preload('user')
        .orderBy('created_at', 'desc')
        .paginate(page, limit)
    } catch (error) {
      throw error
    }
  }
}