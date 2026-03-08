import BaseService from '#base/service/base_service'
import articleRepository from '#repositories/article/article_repository'
import { uploadToS3, deleteFromS3 } from '#helpers/s3_helper'
import { generateUniqueSlug } from '#helpers/slug_helper'
import AuthorizationService from '#base/service/authorization_service'

export default class articleService extends BaseService {
  articleRepo: articleRepository

  constructor() {
    const repo = new articleRepository()
    super(repo)
    this.articleRepo = repo
  }

  async findBySlug(slug: string) {
    const article = await this.articleRepo.findBySlug(slug)
    if (!article) throw new Error('Article not found')
    return article
  }

  async listArticles(page: number, limit: number) {
    return await this.articleRepo.findAllPaginated(page, limit)
  }

  async listByUserId(userId: string, page: number, limit: number) {
    return await this.articleRepo.findByUserIdPaginated(userId, page, limit)
  }

  async createArticle(userId: string, data: any, thumbnail: any) {
    if (!thumbnail) {
      throw new Error('Thumbnail is required')
    }

    if (!thumbnail.isValid) {
      throw new Error('Invalid thumbnail file')
    }

    const slug = await generateUniqueSlug(data.title)

    const upload = await uploadToS3(thumbnail, 'thumbnail')

    try {
      return await this.repository.store({
        user_id: userId,
        title: data.title,
        slug,
        content: data.content,
        thumbnail_url: upload.secureUrl,
        thumbnail_public_id: upload.publicId,
        is_published: data.is_published ?? false,
      })
    } catch (error) {
      await deleteFromS3(upload.publicId)
      throw error
    }
  }

  async updateArticle(articleId: number, userId: string, data: any, thumbnail: any) {
    const article = await this.articleRepo.findById(articleId)
    if (!article) throw new Error('Article not found')

    if (article.user_id !== userId) {
      throw new Error('You are not authorized to edit this article')
    }

    const updateData: any = {}

    if (data.title !== undefined) updateData.title = data.title
    if (data.content !== undefined) updateData.content = data.content
    if (data.is_published !== undefined) updateData.is_published = data.is_published

    if (data.title && data.title !== article.title) {
      updateData.slug = await generateUniqueSlug(data.title, article.id)
    }

    let uploadedThumbnail: { secureUrl: string; publicId: string } | null = null
    if (thumbnail && thumbnail.isValid) {
      const uploaded = await uploadToS3(thumbnail, 'thumbnail')
      uploadedThumbnail = uploaded
      updateData.thumbnail_url = uploaded.secureUrl
      updateData.thumbnail_public_id = uploaded.publicId
    }

    let updatedArticle: any
    try {
      updatedArticle = await this.repository.update(articleId, updateData)
    } catch (error) {
      if (uploadedThumbnail) {
        await deleteFromS3(uploadedThumbnail.publicId)
      }
      throw error
    }

    if (uploadedThumbnail && article.thumbnail_public_id) {
      try {
        await deleteFromS3(article.thumbnail_public_id)
      } catch {
        // Keep update successful even if old thumbnail cleanup fails.
      }
    }

    return updatedArticle
  }

  async deleteArticle(articleId: number, userId: string, userRole: string) {
    const article = await this.articleRepo.findById(articleId)
    if (!article) throw new Error('Article not found')


    AuthorizationService.assertOwnerOrAdmin(
      userId,
      article.user_id,
      userRole,
      'You are not authorized to delete this article'
    )

    if (article.thumbnail_public_id) {
      await deleteFromS3(article.thumbnail_public_id)
    }

    return await this.repository.delete(articleId)
  }
}
