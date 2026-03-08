import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import fs from 'node:fs'

export default class MakeModule extends BaseCommand {
  static commandName = 'make:module'
  static description = 'Create Module structure'

  @args.string({ description: 'Domain name' })
  public domain!: string

  @args.string({ description: 'Model name' })
  public model!: string

  @flags.boolean({ description: 'Enable soft delete' })
  public softDelete!: boolean

  @flags.boolean({ alias: 'uuid', description: 'Enable UUID' })
  public enableUUID!: boolean

  @flags.string({ alias: 'e', description: 'Endpoint name' })
  public endpoint!: string

  public async run() {
    const folders = [
      `app/models/${this.domain}`,
      `app/repositories/${this.domain}`,
      `app/services/${this.domain}`,
      `app/controllers/${this.domain}`,
      `app/validators/${this.domain}`,
      `start/routes/${this.domain.toLowerCase()}`,
    ]

    folders.forEach((folder) => {
      if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder, { recursive: true })
      }
    })

    fs.writeFileSync(`app/models/${this.domain}/${this.model}.ts`, this.generateModel())
    this.logger.info(`Model created`)

    fs.writeFileSync(
      `app/repositories/${this.domain}/${this.model}_repository.ts`,
      this.generateRepository()
    )
    this.logger.info(`Repository created`)

    fs.writeFileSync(`app/services/${this.domain}/${this.model}_service.ts`, this.generateService())
    this.logger.info(`Service created`)

    fs.writeFileSync(
      `app/controllers/${this.domain}/${this.model}_controller.ts`,
      this.generateController()
    )
    this.logger.info(`Controller created`)

    fs.writeFileSync(
      `app/validators/${this.domain}/${this.model}_validator.ts`,
      this.generateCreateValidator()
    )
    this.logger.info(`validator created`)

    fs.writeFileSync(
      `start/routes/${this.domain.toLowerCase()}/${this.endpoint}.ts`,
      this.generateRoute()
    )
    this.logger.info(`Route created`)
  }

  generateModel() {
    return `import { DateTime } from 'luxon'
import { BaseModel${this.enableUUID ? ', beforeCreate' : ''}${this.softDelete ? ', beforeFetch, beforeFind' : ''}, column } from '@adonisjs/lucid/orm'
${this.enableUUID ? "import { v4 as uuidv4, v5 as uuidv5 } from 'uuid'" : ''}
export default class ${this.model} extends BaseModel {
  ${this.softDelete ? 'public static softDeletes = true\n\n' : ''}

  @column({ isPrimary: true })
  declare id: string

  @column.dateTime({ autoCreate: true, serializeAs: 'created_at' })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, serializeAs: 'upated_at' })
  declare updated_at: DateTime
  
  ${this.softDelete ? '@column.dateTime()\n  declare deletedAt: DateTime\n\n' : ''}
  static table = '${this.model.toLowerCase()}'${this.softDelete ? '\n\n  @beforeFind()\n  public static findWithoutSoftDeletes(query: any) {\n    query.whereNull("deleted_at")\n  }\n\n  @beforeFetch()\n  public static fetchWithoutSoftDeletes(query: any) {\n    query.whereNull("deleted_at")\n  }' : ''}${this.enableUUID ? '\n\n  @beforeCreate()\n  public static setUUID(data: ' + this.model + ") {\n    const namespace = uuidv4()\n    data.id = uuidv5('" + this.model + "', namespace)\n  }" : ''}
}`
  }

  generateRepository() {
    return `import BaseRepository from '#base/repositories/base_repository'
import ${this.model} from '#models/${this.domain}/${this.model}'

export default class ${this.model}Repository extends BaseRepository {
  constructor() {
    super(${this.model})
  }
}
`
  }

  generateService() {
    return `import BaseService from '#base/service/base_service'
import ${this.model}Repository from '#repositories/${this.domain}/${this.model}_repository'

export default class ${this.model}Service extends BaseService {
  constructor() {
    super(new ${this.model}Repository())
  }
}`
  }

  generateController() {
    return `import type { HttpContext } from '@adonisjs/core/http'
import ${this.model}Service from '#services/${this.domain}/${this.model}_service'
import { create${this.model}Validator, update${this.model}Validator } from '#validators/${this.domain}/${this.model}_validator'
import { errors } from '@vinejs/vine'

export default class ${this.model}Controller {
  service = new ${this.model}Service()

  public async index ({ request, response }: HttpContext) {
    try {
      const options = request.parseParams(request.all())
      const result = await this.service.getAll(options)
      return response.api(result, 'OK', 200, request)
    } catch (error) {
      return response.error(error.message)
    }
  }

  public async store({ request, response }: HttpContext) {
    try {
      const data = await create${this.model}Validator.validate(request.all())
      const result = await this.service.store(data)
      return response.api(result, '${this.model} created!', 201)
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        return response.error(error.message, error.messages, 422)
      }
      return response.error(error.message)
    }
  }

  public async show ({ params, request, response }: HttpContext) {
    try {
      const options = request.parseParams(request.all())
      const result = await this.service.show(params.id, options)
      if (!result) {
        return response.api(null, ${'`' + this.model + ' with id: ${params.id} not found`'})
      }
      return response.api(result)
    } catch (error) {
      return response.error(error.message)
    }
  }

  public async update ({ params, request, response }: HttpContext) {
    try {
      const data = await update${this.model}Validator.validate(request.all())
      const result = await this.service.update(params.id, data)
      if (!result) {
        return response.api(null, ${'`' + this.model + ' with id: ${params.id} not found`'})
      }
      return response.api(result, '${this.model} updated!')
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        return response.error(error.message, error.messages, 422)
      }
      return response.error(error.message)
    }
  }

  public async destroy ({ params, response }: HttpContext) {
    try {
      const result = await this.service.delete(params.id)
      if (!result) {
        return response.api(null, ${'`' + this.model + ' with id: ${params.id} not found`'})
      }
      return response.api(null, '${this.model} deleted!')
    } catch (error) {
      return response.error(error.message)
    }
  }
        
  public async destroyAll ({ response }: HttpContext) {
    try {
      await this.service.deleteAll()
      return response.api(null, 'All ${this.model} deleted!')
    } catch (error) {
      return response.error(error.message)
    }
  }
}`
  }

  generateCreateValidator() {
    return `import vine from '@vinejs/vine'

export const create${this.model}Validator = vine.compile(
  vine.object({
    //your validation
  })
)

export const update${this.model}Validator = vine.compile(
  vine.object({
    //your validation
  })
)`
  }

  generateRoute() {
    return `import router from '@adonisjs/core/services/router'
const ${this.model}Controller = () => import('#controllers/${this.domain}/${this.model}_controller')

router.group(function () {
  router.delete('/${this.endpoint}', [${this.model}Controller, 'destroyAll']).as('${this.endpoint}.destroyAll')
  router.resource('/${this.endpoint}', ${this.model}Controller).apiOnly()
}).prefix('/api')`
  }
}
