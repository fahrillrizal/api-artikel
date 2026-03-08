import BaseRepository from '#base/repositories/base_repository'
import account from '#models/user/account'

export default class accountRepository extends BaseRepository {
  constructor() {
    super(account)
  }

  async findByEmail(email: string) {
    try {
      return await this.model.query().where('email', email).orWhere('username', email).first()
    } catch (error) {
      throw error
    }
  }
}
