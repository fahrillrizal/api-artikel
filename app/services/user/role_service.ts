import BaseService from '#base/service/base_service'
import roleRepository from '#repositories/user/role_repository'

export default class roleService extends BaseService {
  constructor() {
    super(new roleRepository())
  }
}
