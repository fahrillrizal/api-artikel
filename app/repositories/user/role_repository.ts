import BaseRepository from '#base/repositories/base_repository'
import role from '#models/user/role'

export default class roleRepository extends BaseRepository {
  constructor() {
    super(role)
  }
}
