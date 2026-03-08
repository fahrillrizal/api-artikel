import { Exception } from '@adonisjs/core/exceptions'

export default class DefaultException extends Exception {
  static status = 500
}
