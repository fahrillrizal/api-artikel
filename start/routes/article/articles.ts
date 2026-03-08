import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const articleController = () => import('#controllers/article/article_controller')
const commentController = () => import('#controllers/article/comment_controller')

// Public routes
router.group(function () {
  router.get('/articles', [articleController, 'index']).as('articles.index')
  router.get('/users/:userId/articles', [articleController, 'byUser']).as('articles.byUser')
  router.get('/articles/:slug', [articleController, 'show']).as('articles.show')
  router.get('/articles/:articleId/comments', [commentController, 'index']).as('comments.index')
}).prefix('/api')

// Protected routes
router.group(function () {
  router.post('/articles', [articleController, 'store']).as('articles.store')
  router.patch('/articles/:id', [articleController, 'update']).as('articles.update')
  router.delete('/articles/:id', [articleController, 'destroy']).as('articles.destroy')
  router.get('/my-articles', [articleController, 'myArticles']).as('articles.mine')

  router.post('/articles/:articleId/comments', [commentController, 'store']).as('comments.store')
  router.put('/articles/:articleId/comments/:id', [commentController, 'update']).as('comments.update')
  router.delete('/articles/:articleId/comments/:id', [commentController, 'destroy']).as('comments.destroy')
}).prefix('/api').use(middleware.auth())