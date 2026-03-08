import type { HttpContext } from '@adonisjs/core/http'
import roleService from '#services/user/role_service'
import BaseController from '#base/controllers/base_controller'
import { createroleValidator, updateroleValidator } from '#validators/user/role_validator'

export default class roleController extends BaseController {
  service = new roleService()

  public async index({ request, response }: HttpContext) {
    try {
      const options = request.parseParams(request.all())
      const result = await this.service.getAll(options)
      return response.api(result, 'OK', 200, request)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async store({ request, response }: HttpContext) {
    try {
      const data = await createroleValidator.validate(request.all())
      const result = await this.service.store(data)
      return response.api(result, 'role created!', 201)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async show({ params, request, response }: HttpContext) {
    try {
      const options = request.parseParams(request.all())
      const result = await this.service.show(params.id, options)
      if (!result) {
        return response.api(null, `role with id: ${params.id} not found`)
      }
      return response.api(result)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async update({ params, request, response }: HttpContext) {
    try {
      const data = await updateroleValidator.validate(request.all())
      const result = await this.service.update(params.id, data)
      if (!result) {
        return response.api(null, `role with id: ${params.id} not found`)
      }
      return response.api(result, 'role updated!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async destroy({ params, response }: HttpContext) {
    try {
      const result = await this.service.delete(params.id)
      if (!result) {
        return response.api(null, `role with id: ${params.id} not found`)
      }
      return response.api(null, 'role deleted!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async destroyAll({ response }: HttpContext) {
    try {
      await this.service.deleteAll()
      return response.api(null, 'All role deleted!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }
}
