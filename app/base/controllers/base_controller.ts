import { errors } from '@vinejs/vine'

export default class BaseController {
  private normalizeValidationErrors(error: any) {
    const rawMessages = error?.messages ?? error?.errors

    if (Array.isArray(rawMessages)) {
      return rawMessages.map((item: any) => ({
        field: item?.field ?? null,
        rule: item?.rule ?? null,
        message: item?.message ?? 'Invalid input',
      }))
    }

    if (Array.isArray(rawMessages?.errors)) {
      return rawMessages.errors.map((item: any) => ({
        field: item?.field ?? null,
        rule: item?.rule ?? null,
        message: item?.message ?? 'Invalid input',
      }))
    }

    return null
  }

  protected handleError(error: any, response: any) {
    const validationErrors = this.normalizeValidationErrors(error)

    if (error instanceof errors.E_VALIDATION_ERROR || (error?.status === 422 && validationErrors)) {
      const firstMessage = validationErrors?.[0]?.message ?? 'Validation failure'
      return response.error(firstMessage, validationErrors, 422)
    }

    if (error?.status) {
      return response.status(error.status).send({
        statusCode: error.status,
        message: error.message,
        errors: error.errors ?? validationErrors,
      })
    }

    return response.error(error?.message ?? 'Internal server error')
  }
}
