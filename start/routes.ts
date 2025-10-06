/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import User from '../app/models/user.js'
import { middleware } from './kernel.js'
import AuthController from '../app/controllers/http/auth_controller.js'
router.get('/', async () => {
  return {
    hello: 'world',
  }
})
router.post('users/:id/tokens', async ({ params }) => {
  const user = await User.findOrFail(params.id)
  const token = await User.accessTokens.create(user)

  return {
    type: 'bearer',
    value: token.value!.release(),
  }
})

router.post('/register', [AuthController,'register'])
router.post('/login', [AuthController, 'login'])

// protect logout and any private route
router.post('/logout', 'AuthController.logout').use(middleware.auth())
router
  .get('/me', async ({ auth }) => {
    await auth.use('api').authenticate()
    return auth.use('api').user
  })
  .use(middleware.auth())