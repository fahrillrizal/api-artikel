import type { HttpContext } from '@adonisjs/core/http'
import commentService from '#services/article/comment_service'
import BaseController from '#base/controllers/base_controller'
import { createcommentValidator, updatecommentValidator } from '#validators/article/comment_validator'

export default class commentController extends BaseController {
  service = new commentService()

  public async index({ params, request, response }: HttpContext) {
    try {
      const page = request.input('page', 1)
      const limit = request.input('limit', 10)

      const result = await this.service.listByArticle(
        Number(params.articleId),
        page,
        limit
      )
      return response.api(result, 'OK', 200, request)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async store({ params, request, response, auth }: HttpContext) {
    try {
      const data = await createcommentValidator.validate(request.all())

      const result = await this.service.createComment(
        auth.user!.id,
        Number(params.articleId),
        data.comment
      )
      return response.api(result, 'Comment created!', 201)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async update({ params, request, response, auth }: HttpContext) {
    try {
      const data = await updatecommentValidator.validate(request.all())

      const result = await this.service.updateComment(
        Number(params.articleId),
        Number(params.id),
        auth.user!.id,
        data.comment
      )
      return response.api(result, 'Comment updated!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async destroy({ params, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      await user.load('role')

      await this.service.deleteComment(
        Number(params.articleId),
        Number(params.id),
        user.id,
        user.role?.code || 'user'
      )

      return response.api(null, 'Comment deleted!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }
}