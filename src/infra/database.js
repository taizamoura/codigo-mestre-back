const knex = require('knex')
const { defaultsDeep } = require('lodash')

const { getDatabaseConfig } = require('./config')
const DB_PREFIX = process.env.DB_PREFIX ? process.env.DB_PREFIX : ''

const buildConfig = () =>
  Object.freeze({
    client: 'pg',
    pool: { min: 0, max: 5, idleTimeoutMillis: 60000 },
    connection: Object.freeze({
      ...getDatabaseConfig()
    })
  })

const getConfig = (database, extra = {}) => {
  const dbName = `${DB_PREFIX}${database}`
  
  return defaultsDeep(
    { connection: { database: dbName } },
    extra,
    buildConfig()
  )
}

const connect = (logger, datasource, config) => {
  return knex(
    getConfig(datasource, {
      ...config,
      pool: {
        afterCreate: (conn, done) => {
          logger.info(`Connected on ${datasource} database`)
          done()
        }
      }
    })
  )
}

const buildConnector = (logger, config = {}) => {
  return datasource => {
    return connect(logger, datasource, config)
  }
}

module.exports = { connect, buildConfig, getConfig, buildConnector }
