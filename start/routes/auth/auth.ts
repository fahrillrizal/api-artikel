import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth/auth_controller')

router.group(function () {
  router.post('/register', [AuthController, 'register']).as('auth.register')
  router.post('/login', [AuthController, 'login']).as('auth.login')
  router.get('/google/redirect', [AuthController, 'oauthRedirect']).as('auth.redirect')
  router.get('/google/callback', [AuthController, 'oauthCallback']).as('auth.callback')
  router.post('/forgot-password', [AuthController, 'forgotPassword']).as('auth.forgot-password')
  router.post('/reset-password', [AuthController, 'restorePassword']).as('auth.reset-password')

  router.post('/logout', [AuthController, 'logout']).as('auth.logout').use(middleware.auth())
}).prefix('/auth')