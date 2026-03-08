import { Request } from '@adonisjs/core/http'

declare module '@adonisjs/core/http' {
  interface Request {
    parseParams(request: any): any
  }
}
