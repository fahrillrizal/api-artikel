import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Role from '#models/user/role'

export default class extends BaseSeeder {
  public async run() {
    const roles = [
      { code: 'admin', name: 'Admin' },
      { code: 'user', name: 'User' },
    ]

    for (const role of roles) {
      await Role.firstOrCreate({ code: role.code }, role)
    }
  }
}
