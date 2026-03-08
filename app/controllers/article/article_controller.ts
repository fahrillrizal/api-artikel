import type { HttpContext } from '@adonisjs/core/http'
import articleService from '#services/article/article_service'
import BaseController from '#base/controllers/base_controller'
import {
  createarticleValidator,
  updatearticleValidator,
} from '#validators/article/article_validator'

export default class ArticleController extends BaseController {
  service = new articleService()

  private readonly ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic']

  private validateThumbnail(thumbnail: any, required: boolean = true) {
    if (!thumbnail && required) {
      throw {
        status: 400,
        message: 'Thumbnail is required',
        errors: null,
      }
    }

    if (thumbnail) {
      const extname = String(thumbnail.extname || '').toLowerCase()
      if (!this.ALLOWED_EXTENSIONS.includes(extname)) {
        throw {
          status: 400,
          message: 'Invalid image file. Allowed: jpg, jpeg, png, gif, webp, heic',
          errors: null,
        }
      }

      if (thumbnail.size > 5 * 1024 * 1024) {
        throw {
          status: 400,
          message: 'Thumbnail size must be less than 5MB',
          errors: null,
        }
      }

      if (!thumbnail.tmpPath) {
        throw {
          status: 400,
          message: 'Failed to process uploaded file',
          errors: null,
        }
      }
    }
  }

  public async index({ request, response }: HttpContext) {
    try {
      const page = Number(request.input('page', 1))
      const limit = Number(request.input('limit', 10))
      const result = await this.service.listArticles(page, limit)
      return response.api(result, 'OK', 200, request)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async myArticles({ request, response, auth }: HttpContext) {
    try {
      const page = Number(request.input('page', 1))
      const limit = Number(request.input('limit', 10))
      const result = await this.service.listByUserId(auth.user!.id, page, limit)
      return response.api(result, 'OK', 200, request)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async byUser({ params, request, response }: HttpContext) {
    try {
      const page = Number(request.input('page', 1))
      const limit = Number(request.input('limit', 10))
      const result = await this.service.listByUserId(String(params.userId), page, limit)
      return response.api(result, 'OK', 200, request)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async store({ request, response, auth }: HttpContext) {
    try {
      const thumbnail = request.file('thumbnail')

      this.validateThumbnail(thumbnail, true)

      const data = await createarticleValidator.validate(request.all())

      const result = await this.service.createArticle(auth.user!.id, data, thumbnail!)

      return response.api(result, 'Article created!', 201)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async update({ params, request, response, auth }: HttpContext) {
    try {
      const thumbnail = request.file('thumbnail')

      this.validateThumbnail(thumbnail, false)

      const data = await updatearticleValidator.validate(request.all())

      const result = await this.service.updateArticle(
        Number(params.id),
        auth.user!.id,
        data,
        thumbnail
      )

      return response.api(result, 'Article updated!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async show({ params, response }: HttpContext) {
    try {
      const result = await this.service.findBySlug(params.slug)
      return response.api(result)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async destroy({ params, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      await user.load('role')

      await this.service.deleteArticle(Number(params.id), user.id, user.role?.code || 'user')

      return response.api(null, 'Article deleted!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }
}