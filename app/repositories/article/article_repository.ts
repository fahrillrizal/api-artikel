import BaseRepository from '#base/repositories/base_repository'
import Article from '#models/article/article'

export default class articleRepository extends BaseRepository {
  constructor() {
    super(Article)
  }

  async findAllPaginated(page: number, limit: number) {
    try {
      return await Article.query()
        .whereNull('deleted_at')
        .preload('user')
        .orderBy('created_at', 'desc')
        .paginate(page, limit)
    } catch (error) {
      throw error
    }
  }

  async findByUserIdPaginated(userId: string, page: number, limit: number) {
    try {
      return await Article.query()
        .where('user_id', userId)
        .whereNull('deleted_at')
        .preload('user')
        .orderBy('created_at', 'desc')
        .paginate(page, limit)
    } catch (error) {
      throw error
    }
  }

  async findBySlug(slug: string) {
    try {
      return await Article.query()
        .where('slug', slug)
        .whereNull('deleted_at')
        .preload('user')
        .preload('comments', (query) => {
          query.whereNull('deleted_at')
            .preload('user')
            .orderBy('created_at', 'desc')
        })
        .first()
    } catch (error) {
      throw error
    }
  }

  async findById(id: number) {
    try {
      return await Article.query()
        .where('id', id)
        .whereNull('deleted_at')
        .preload('user')
        .first()
    } catch (error) {
      throw error
    }
  }
}