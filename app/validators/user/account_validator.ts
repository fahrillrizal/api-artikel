import vine from '@vinejs/vine'
import { accountValidationMessages } from '#validators/validation_messages'

export const createaccountValidator = vine.compile(
  vine.object({
    urole_id: vine.string().exists({
      table: 'user.role',
      column: 'id',
    }),
    username: vine.string().unique({
      table: 'user.account',
      column: 'username',
    }),
    email: vine
      .string()
      .email()
      .unique({
        table: 'user.account',
        column: 'email',
      }),
    google_id: vine.string().optional(),
    fullname: vine.string().optional(),
    is_ban: vine.boolean().optional(),
    password: vine.string(),
    avatar: vine
      .file({
        size: '2mb',
        extnames: ['jpg', 'png', 'jpeg', 'webp'],
      })
      .optional(),
  })
)

createaccountValidator.messagesProvider = accountValidationMessages

export const updateaccountValidator = vine.compile(
  vine.object({
    urole_id: vine
      .string()
      .exists({
        table: 'user.role',
        column: 'id',
      })
      .optional(),
    username: vine.string().optional(),
    email: vine
      .string()
      .email()
      .unique({
        table: 'user.account',
        column: 'email',
      })
      .optional(),
    google_id: vine.string().optional(),
    fullname: vine.string().optional(),
    is_ban: vine.boolean().optional(),
    password: vine.string().optional(),
    avatar: vine
      .file({
        size: '2mb',
        extnames: ['jpg', 'png', 'jpeg', 'webp'],
      })
      .optional(),
  })
)

updateaccountValidator.messagesProvider = accountValidationMessages
