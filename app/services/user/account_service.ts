import BaseService from '#base/service/base_service'
import accountRepository from '#repositories/user/account_repository'
import helper from '#helpers/file_helpers'

export default class accountService extends BaseService {
  helper = new helper()
  constructor() {
    super(new accountRepository())
  }

  async store(data: any) {
    try {
      if (data.avatar) {
        data.avatar = await this.helper.uploadLocal(data.avatar, 'avatar')
      }
      return await this.repository.store(data)
    } catch (error) {
      throw error
    }
  }

  async update(id: any, data: any) {
    try {
      const user = await this.repository.find(id)
      if (data.avatar) {
        await this.helper.deleteLocal(user.avatar)
        data.avatar = await this.helper.uploadLocal(data.avatar, 'avatar')
      }

      return await this.repository.update(id, data)
    } catch (error) {
      throw error
    }
  }

  async findByEmail(email: string) {
    try {
      const akun = await this.repository.findByEmail(email)
      return akun
    } catch (error) {
      throw error
    }
  }
}
