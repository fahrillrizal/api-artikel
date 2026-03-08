import router from '@adonisjs/core/services/router'
const roleController = () => import('#controllers/user/role_controller')

router
  .group(function () {
    router.delete('/roles', [roleController, 'destroyAll']).as('roles.destroyAll')
    router.resource('/roles', roleController).apiOnly().except(['update'])
    router.patch('/roles/:id', [roleController, 'update']).as('roles.update')
  })
  .prefix('api')
