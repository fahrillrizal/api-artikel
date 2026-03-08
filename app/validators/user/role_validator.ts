import vine from '@vinejs/vine'
import { roleValidationMessages } from '#validators/validation_messages'

export const createroleValidator = vine.compile(
  vine.object({
    code: vine.string(),
    name: vine.string(),
  })
)

createroleValidator.messagesProvider = roleValidationMessages

export const updateroleValidator = vine.compile(
  vine.object({
    code: vine.string().optional(),
    name: vine.string().optional(),
  })
)

updateroleValidator.messagesProvider = roleValidationMessages
