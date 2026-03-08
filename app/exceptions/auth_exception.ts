import { Exception } from '@adonisjs/core/exceptions'
import { HttpContext } from '@adonisjs/core/http'

export default class AuthException extends Exception {
  public async handle(error: this, ctx: HttpContext) {
    const message = error.message.split(': ')[1]
    ctx.response.error(message, error.code, error.status)
  }
}
