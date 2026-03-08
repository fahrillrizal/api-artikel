import { Response } from '@adonisjs/core/http'

declare module '@adonisjs/core/http' {
  interface Response {
    api(
      data?: any | null,
      message?: string | null,
      code?: number | null,
      request?: any | null
    ): void

    error(message?: string | null, errors?: any | null, code?: number | null): void
  }
}
