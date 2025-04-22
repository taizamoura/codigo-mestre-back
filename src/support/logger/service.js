const pino = require('pino')
const { isTesting } = require('../tests')
const { isDev } = require('../')
const dest = pino.destination()

const logger = pino(
  {
    name: 'codigomestre-graphql',
    messageKey: 'message',
    sync: false,
    level: process.env.LOG_LEVEL || 'info',
    transport: isDev && !isTesting() ? { target: 'pino-pretty' } : undefined,
    formatters: {
      level(label) {
        return { level: label }
      }
    },
    base: {
      instance: process.env.NODE_APP_INSTANCE,
      processName: process.env.name,
      appVersion:
        process.env.APP_VERSION || require('../../../package.json').version
    }
  },
  dest
)

if (!isTesting()) {
  setInterval(() => {
    logger.flush()
  }, 7000).unref()
}

module.exports = { logger }