const { verify, JsonWebTokenError } = require('jsonwebtoken')
const { last, isEmpty } = require('lodash')
const { AuthenticationError } = require('apollo-server-koa')
const {
  auth: { JWT_KEY }
} = require('../../infra/config')

/**
 * extract token from request
 *
 * @param {request} req
 *
 * @returns {String|Boolean}
 */
const getToken = (logger, req) => {
  try {
    const header = req.header.authorization || req.header.Authorization
    const values = (header || '').split(' ')

    const token = last(values)

    if (token === 'undefined' || isEmpty(token)) {
      return false
    }

    return token
  } catch (e) {
    logger.warn(e.message)
    return false
  }
}

const loadUser = async (logger, conn, token) => {
  try {
    logger.debug({ token }, 'Loading user from token')
    const { id, email } = verify(token, JWT_KEY)

    const user = await conn('users').where({ id, email }).first()

    return user || Promise.reject(new AuthenticationError('Missing user'))
  } catch (err) {
    logger.warn({ action: 'loadUser', errorName: err.name }, err.message)

    if (err instanceof JsonWebTokenError) {
      const gqlError = new AuthenticationError('Fail to validate token')
      gqlError.originalError = err
      return Promise.reject(gqlError)
    }

    return Promise.reject(err)
  }
}

module.exports = { getToken, loadUser }