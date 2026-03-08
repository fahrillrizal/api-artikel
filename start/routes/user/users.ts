import router from '@adonisjs/core/services/router'
const accountController = () => import('#controllers/user/account_controller')

router
  .group(function () {
    router.delete('/users', [accountController, 'destroyAll']).as('users.destroyAll')
    router.resource('/users', accountController).apiOnly().except(['update'])
    router.patch('/users/:id', [accountController, 'update']).as('users.update')
  })
  .prefix('/api')
