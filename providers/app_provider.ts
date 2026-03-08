import type { ApplicationService } from '@adonisjs/core/types'
import { Response, Request } from '@adonisjs/core/http'
import ParseParamService from '#base/service/parse_param_service'
import ParseUrlService from '#base/service/parse_url_service'

export default class AppProvider {
  constructor(protected app: ApplicationService) {}

  async boot() {
    this.extendRequest()
    this.extendResponse()
  }

  extendResponse() {
    Response.macro(
      'api',
      function (this: any, data: any, message = 'OK', code = 200, request = null) {
        const parseUrlService = new ParseUrlService()

        if (data) {
          if (data.rows && Array.isArray(data.rows)) {
            const currentPage = Number(data.currentPage ?? 1)
            const lastPage = Number(data.lastPage ?? 1)

            const url = parseUrlService.parseUrl(request, currentPage, lastPage)

            return this.status(code).json({
              data: data.rows,
              page: currentPage,
              total: data.total ? Number(data.total) : data.rows.length,
              perPage: Number(data.perPage ?? data.rows.length),
              lastPage: lastPage,
              nextPage: url.nextUrl,
              previousPage: url.prevUrl,
              statusCode: code,
              message,
            })
          }

          if (Array.isArray(data)) {
            return this.status(code).json({
              data,
              page: 1,
              total: data.length,
              perPage: data.length,
              lastPage: 1,
              nextPage: null,
              previousPage: null,
              statusCode: code,
              message,
            })
          }

          return this.status(code).json({
            data,
            statusCode: code,
            message,
          })
        }

        return this.status(code).json({
          data: null,
          statusCode: code,
          message,
        })
      }
    )

    Response.macro('error', function (this: any, message: any, errors = null, code = 400) {
      return this.status(code).json({
        statusCode: code,
        message: message ?? 'An error occurred',
        errors,
      })
    })
  }

  extendRequest() {
    Request.macro('parseParams', function (this: any) {
      const parseParamService = new ParseParamService()
      return parseParamService.parse(this.all())
    })
  }
}
