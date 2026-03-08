import type { HttpContext } from '@adonisjs/core/http'
import accountService from '#services/user/account_service'
import BaseController from '#base/controllers/base_controller'
import { createaccountValidator, updateaccountValidator } from '#validators/user/account_validator'

export default class accountController extends BaseController {
  service = new accountService()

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
      const data = await createaccountValidator.validate(request.all())
      const result = await this.service.store(data)
      return response.api(result, 'account created!', 201)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async show({ params, request, response }: HttpContext) {
    try {
      const options = request.parseParams(request.all())
      const result = await this.service.show(params.id, options)
      if (!result) {
        return response.api(null, `account with id: ${params.id} not found`)
      }
      return response.api(result)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async update({ params, request, response, auth }: HttpContext) {
    try {
      const user = await auth.authenticate()

      if (user.id !== params.id) {
        return response.error('You are not authorized to update this account', null, 403)
      }

      const data = await updateaccountValidator.validate(request.all())
      const result = await this.service.update(params.id, data)
      if (!result) {
        return response.api(null, `account with id: ${params.id} not found`)
      }
      return response.api(result, 'account updated!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async destroy({ params, response, auth }: HttpContext) {
    try {
      const user = await auth.authenticate()
      await user.load('role')

      const isOwner = user.id === params.id
      const isAdmin = user.role?.code === 'admin'

      if (!isOwner && !isAdmin) {
        return response.error('You are not authorized to delete this account', null, 403)
      }

      const result = await this.service.delete(params.id)
      if (!result) {
        return response.api(null, `account with id: ${params.id} not found`)
      }
      return response.api(null, 'account deleted!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async destroyAll({ response }: HttpContext) {
    try {
      await this.service.deleteAll()
      return response.api(null, 'All account deleted!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }
}
