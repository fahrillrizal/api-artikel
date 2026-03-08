import accountRepository from '#repositories/user/account_repository'
import Hash from '@adonisjs/core/services/hash'
import jwt from 'jsonwebtoken'
import DefaultException from '#exceptions/default_exception'
import moment from 'moment'
import Base64 from 'base-64'
import Mail from '@adonisjs/mail/services/main'
import User from '#models/user/account'
import Env from '#start/env'

export default class AuthService {
  accountRepository = new accountRepository()

  async login(credentials: any, rememberMe: boolean) {
    try {
      const identifier = credentials.credential ?? credentials.email
      const user = await this.accountRepository.findByEmail(identifier)
      if (!user || !(await Hash.verify(user.password, credentials.password))) {
        throw new DefaultException('Invalid email or password!')
      }
      if (user.is_ban) {
        throw new DefaultException('User banned!')
      }
      await user.load('role')
      return await this.generateToken(user, rememberMe)
    } catch (error) {
      throw error
    }
  }

  async forgotPassword(credential: any) {
    try {
      const user = await this.accountRepository.findByEmail(credential)
      if (!user) {
        throw new DefaultException('User not found')
      }

      const token = await this.generateRestorePasswordToken(user)
      const restoreUrlWithToken = Env.get('FE_URL') + '/reset-password?token=' + token

      await this.sendEmailRestorePassword(user.email, restoreUrlWithToken)
    } catch (error) {
      throw error
    }
  }

  async restorePassword(request: any) {
    try {
      const { expiresIn, credential } = await this.decryptToken(request.token)
      if (!this.checkExpirationToken(expiresIn)) {
        throw new DefaultException('Token expired')
      }

      const user = await this.accountRepository.findByEmail(credential)
      await this.accountRepository.update(user.id, {
        password: request.password,
      })
    } catch (error) {
      throw error
    }
  }

  async generateToken(user: User, rememberMe: boolean) {
    try {
      const { sign } = jwt
      const expiresIn = rememberMe ? '7days' : '4hours'
      const token = await User.accessTokens.create(user, undefined, { expiresIn: expiresIn })
      const jwtToken = sign({ user }, 'PeSgVkYp3s6v9y$B&E)H@McQfTjWnZq4', {
        expiresIn: rememberMe ? '7d' : '4h',
      })
      return { token: token.value!.release(), jwtToken }
    } catch (error) {
      throw error
    }
  }

  async generateRestorePasswordToken(user: any) {
    try {
      const expiresIn = moment().add(30, 'm')
      const token = Base64.encode(expiresIn + ';' + user.email)
      return token
    } catch (error) {
      throw error
    }
  }

  async decryptToken(token: any) {
    try {
      const encrypt = Base64.decode(token).split(';')
      const result = {
        expiresIn: encrypt[0],
        credential: encrypt[1],
      }
      return result
    } catch (error) {
      throw error
    }
  }

  async sendEmailRestorePassword(email: any, token: any) {
    try {
      await Mail.send((message: any) => {
        message
          .from(Env.get('SMTP_USERNAME'), 'Me')
          .to(email)
          .subject('Reset Password!')
          .htmlView('restore_password', { token })
      })
    } catch (error) {
      throw error
    }
  }

  checkExpirationToken(expiresIn: any) {
    return expiresIn > moment()
  }
}
