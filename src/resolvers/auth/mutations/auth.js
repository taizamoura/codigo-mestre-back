const { attemptLogin } = require('../../../domains/auth/attempt')

async function auth(_, { email, password }, ctx) {
  const { user, token } = await attemptLogin(ctx, { email, password })

  ctx.logger.info({ email }, 'Successfully logged in user')
  return { user, token }
}

module.exports = {
  auth
};
