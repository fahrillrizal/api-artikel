import BaseService from '#base/service/base_service'
import commentRepository from '#repositories/article/comment_repository'
import articleRepository from '#repositories/article/article_repository'
import AuthorizationService from '#base/service/authorization_service'

export default class commentService extends BaseService {
  commentRepo: commentRepository
  articleRepo: articleRepository

  constructor() {
    const repo = new commentRepository()
    super(repo)
    this.commentRepo = repo
    this.articleRepo = new articleRepository()
  }

  async listByArticle(articleId: number, page: number, limit: number) {
    try {
      const article = await this.articleRepo.findById(articleId)
      if (!article) throw new Error('Article not found')
      return await this.commentRepo.findByArticleId(articleId, page, limit)
    } catch (error) {
      throw error
    }
  }

  async createComment(userId: string, articleId: number, comment: string) {
    try {
      const article = await this.articleRepo.findById(articleId)
      if (!article) throw new Error('Article not found')
      return await this.repository.store({
        user_id: userId,
        article_id: articleId,
        body: comment,
      })
    } catch (error) {
      throw error
    }
  }

  async updateComment(articleId: number, commentId: number, userId: string, comment: string) {
    try {
      const existingComment = await this.commentRepo.findById(commentId)
      if (!existingComment) throw new Error('Comment not found')

      if (existingComment.article_id !== articleId) {
        const error: any = new Error('Comment does not belong to this article')
        error.status = 400
        throw error
      }

      AuthorizationService.assertOwner(
        userId,
        existingComment.user_id,
        'You are not authorized to edit this comment'
      )

      return await this.repository.update(commentId, { body: comment })
    } catch (error) {
      throw error
    }
  }

  async deleteComment(articleId: number, commentId: number, userId: string, userRole: string) {
    try {
      const comment = await this.commentRepo.findById(commentId)
      if (!comment) throw new Error('Comment not found')

      if (comment.article_id !== articleId) {
        const error: any = new Error('Comment does not belong to this article')
        error.status = 400
        throw error
      }

      AuthorizationService.assertOwnerOrAdmin(
        userId,
        comment.user_id,
        userRole,
        'You are not authorized to delete this comment'
      )

      return await this.repository.delete(commentId)
    } catch (error) {
      throw error
    }
  }
}