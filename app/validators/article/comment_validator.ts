import vine from '@vinejs/vine'
import { commentValidationMessages } from '#validators/validation_messages'

export const createcommentValidator = vine.compile(
  vine.object({
    comment: vine.string().trim().minLength(1).maxLength(2000),
  })
)

createcommentValidator.messagesProvider = commentValidationMessages

export const updatecommentValidator = vine.compile(
  vine.object({
    comment: vine.string().trim().minLength(1).maxLength(2000),
  })
)

updatecommentValidator.messagesProvider = commentValidationMessages