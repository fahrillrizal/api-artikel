import vine from '@vinejs/vine'
import { authValidationMessages } from '#validators/validation_messages'

export const registerValidator = vine.compile(
  vine.object({
    fullname: vine.string().trim().minLength(2).maxLength(255),
    email: vine.string().trim().email().unique({
      table: 'user.account',
      column: 'email',
    }),
    username: vine.string().trim().minLength(3).maxLength(50).unique({
      table: 'user.account',
      column: 'username',
    }),
    password: vine
      .string()
      .minLength(6)
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/),
    confirm_password: vine.string(),
  })
)

registerValidator.messagesProvider = authValidationMessages
