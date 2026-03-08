import vine from '@vinejs/vine'
import { articleValidationMessages } from '#validators/validation_messages'

export const createarticleValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(5).maxLength(255),
    content: vine.string().trim().minLength(10),
    is_published: vine.boolean().optional(),
  })
)

createarticleValidator.messagesProvider = articleValidationMessages

export const updatearticleValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(5).maxLength(255).optional(),
    content: vine.string().trim().minLength(10).optional(),
    is_published: vine.boolean().optional(),
  })
)

updatearticleValidator.messagesProvider = articleValidationMessages