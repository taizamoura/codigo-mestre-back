const { isEmpty } = require('lodash')
const { ForbiddenError } = require('apollo-server-koa')

const { buildConnector: makeConnector } = require('../../infra/database')

const buildConnector = (parentLogger, config = {}, controller = null) => {
  const cache = new Map()

  const connect = makeConnector(
    parentLogger.child({ context: 'db:connector' }),
    config
  )

  if (controller) {
    controller.signal.addEventListener('abort', () => {
      for (const [datasource, conn] of cache) {
        conn.destroy()
        cache.delete(datasource)
      }
    })
  }

  return (logger, datasource) => {
    if (isEmpty(datasource)) {
      logger.warn('Missing datasource, denying request')

      return Promise.reject(new ForbiddenError('Missing datasource'))
    }

    if (cache.has(datasource)) {
      logger.debug(`Using cached connection (${datasource})`)
      return cache.get(datasource)
    }

    cache.set(datasource, connect(datasource))

    return cache.get(datasource)
  }
}

module.exports = { buildConnector }
