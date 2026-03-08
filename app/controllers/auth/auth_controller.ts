import { HttpContext } from '@adonisjs/core/http'
import authService from '#services/auth/auth_service'
import accountService from '#services/user/account_service'
import BaseController from '#base/controllers/base_controller'
import { registerValidator } from '#validators/auth/auth_validator'
import Role from '#models/user/role'
import Base64 from 'base-64'
import Env from '#start/env'

export default class AuthController extends BaseController {
  service = new authService()
  accountService = new accountService()

  private async getDefaultUserRoleId() {
    const role = await Role.query().where('code', 'user').first()
    if (!role) {
      throw new Error("Default role 'user' not found. Please create it first.")
    }
    return role.id
  }

  public async register({ request, response }: HttpContext) {
    try {
      const data = await registerValidator.validate(request.all())

      if (data.password !== data.confirm_password) {
        return response.error('Confirm password must match password', null, 422)
      }

      const payload = {
        fullname: data.fullname,
        email: data.email,
        username: data.username,
        password: data.password,
      }

      const defaultRoleId = await this.getDefaultUserRoleId()
      const existing = await this.accountService.findByEmail(payload.email)
      if (existing) {
        return response.error('Email already registered', null, 409)
      }

      const result = await this.accountService.store({
        ...payload,
        urole_id: defaultRoleId,
      })

      return response.api(
        { id: result.id, fullname: result.fullname, email: result.email },
        'Registration successful',
        201
      )
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async login({ request, response }: HttpContext) {
    try {
      const authHeader = request.header('authorization')
      const body = request.only(['credential', 'email', 'password', 'remember_me'])
      const credential = body.credential ?? body.email

      const credentials = credential && body.password
        ? { credential, password: body.password }
        : authHeader?.startsWith('Basic ')
          ? this.getBasicAuth(authHeader)
          : null

      if (!credentials?.credential || !credentials?.password) {
        return response.error('Credential (email/username) and password are required', null, 422)
      }

      const rememberMe = body.remember_me ?? false
      const token = await this.service.login(credentials, rememberMe)
      return response.api(token, 'OK', 200, request)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async logout({ auth, response }: HttpContext) {
    try {
      await auth.use('api').invalidateToken()
      return response.api(null, 'Logout successful!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async oauthRedirect({ ally, response }: HttpContext) {
    try {
      return ally.use('google').redirect()
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async oauthCallback({ ally, response }: HttpContext) {
    try {
      const google = await ally.use('google').user()
      const defaultRoleId = await this.getDefaultUserRoleId()
      let user = await this.accountService.findByEmail(google.email)

      if (!user) {
        user = await this.accountService.store({
          fullname: google.name,
          email: google.email,
          username: google.email.split('@')[0],
          google_id: google.id,
          password: Math.random().toString(36).slice(-12) + 'Aa1!',
          urole_id: defaultRoleId,
        })
      } else {
        if (!user.google_id) {
          await this.accountService.update(user.id, {
            google_id: google.id,
          })
        }
      }

      await user.load('role')
      const authResult = await this.service.generateToken(user, true)
      const encodeToken = Base64.encode(JSON.stringify(authResult))
      return response.redirect().toPath(`${Env.get('FE_URL')}/google-redirect?token=${encodeToken}`)
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async forgotPassword({ request, response }: HttpContext) {
    try {
      const data = await request.all()
      await this.service.forgotPassword(data.credential)
      return response.api(null, 'Forgot password link has been sent to your email')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  public async restorePassword({ request, response }: HttpContext) {
    try {
      const data = await request.all()
      await this.service.restorePassword(data)
      return response.api(null, 'Password restored!')
    } catch (error) {
      return this.handleError(error, response)
    }
  }

  getBasicAuth(authHeader: string) {
    const encodedCredential = authHeader.split(' ')[1]
    const data = Base64.decode(encodedCredential).split(':')
    return { credential: data[0], password: data.slice(1).join(':') }
  }
}
