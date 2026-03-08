/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import Route from '@adonisjs/core/services/router'

//import file routes disini
import '#routes/user/roles'
import '#routes/user/users'
import '#routes/auth/auth'
import '#routes/article/articles'

Route.get('/api', async ({ response }) => {
  return response.status(200).json({ message: 'It works!' })
})

Route.get('*', async ({ request, response }) => {
  if (request.url().startsWith('/uploads')) {
    return response.notFound()
  }

  return response.status(404).json({
    status: 'error',
    message: 'Route not found',
  })
})
