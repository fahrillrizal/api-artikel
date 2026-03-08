declare module '@adonisjs/core/services/response' {
  interface Response {
    api(data?: any, message?: string, code?: number, request?: any): any
    error(message?: string, errors?: any, code?: number): any
  }

  interface ResponseConstructor {
    macro(name: string, callback: (this: any, ...args: any[]) => any): void
  }
}
