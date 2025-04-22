const { buildServer } = require('./server')
const { logger } = require('./support/logger')
const { onStop } = require('./support/signal')
const { wait } = require('./support/promises')

const main = async (options = {}) => {
  const port = options.port  || process.env.PORT

  const { server } = await buildServer({ logger })
    .then(async server => {
      const { url } = await server.listen(port ||  3712)

      return { url, server }
    })
    .then(async ({ url, server }) => {
      logger.info(
        { NODE_ENV: process.env.NODE_ENV },
        `🚀  Server ready at ${url}`
      )
      process.send && process.send('ready') // PM2: Graceful start
      return { server }
    })
    .catch(err => {
      logger.error(`🚨 Server error: ${err.message}`)
    })

  let stopped = false

  await wait()

  const stop = () => {
    if (stopped) {
      return
    }

    stopped = true

    return Promise.all([
      server.stop(),
    ]).then(() => {
      logger.warn('stopped')
    })
  }

  const remove = onStop(stop) // Graceful kill

  return {
    migrate: datasource => server.migrate(datasource),
    stop: async () => {
      remove()
      return stop()
    }
  }
}

module.exports = { main }