const path = require('path')
const Koa = require('koa')
const { ApolloServer } = require('apollo-server-koa')
const { makeExecutableSchema } = require('@graphql-tools/schema')

const { buildTypeDefs } = require('./type-defs')
const { buildResolvers } = require('./resolvers')

const { buildContext, buildConnector } = require('./context')
const { buildOnHealthCheck } = require('./health-check')

const plugins = require('./plugins')
const schemaDirectives = require('../directives')

const isProd = process.env.NODE_ENV === 'production'
const isTest = process.env.IS_TEST === 'yes'

const buildServer = async ({ logger }) => {
  const controller = new AbortController()

  const [resolvers, typeDefs] = await Promise.all([
    buildResolvers(),
    buildTypeDefs()
  ])

  const loadDb = buildConnector(logger, {}, controller)

  let schema = makeExecutableSchema({
    typeDefs,
    resolvers
  })

  for (const [directiveName, applyDirective] of Object.entries(
    schemaDirectives
  )) {
    schema = applyDirective(directiveName, schema)
  }

  const server = new ApolloServer({
    context: buildContext({ logger, loadDb }),
    logger,
    tracing: !isTest && !isProd,
    subscriptions: false,
    uploads: false,
    formatError(error) {
      return {
        ...error,
        message: error.message.replace('Context creation failed:', '').trim()
      }
    },
    plugins,
    schema
  })

  const app = new Koa()

  await server.start()
  server.applyMiddleware({
    app,
    // onHealthCheck: buildOnHealthCheck({ logger })
  })

  /** @type import('http').Server */
  let httpServer

  return {
    async migrate(datasource) {
      const conn = loadDb(logger, datasource)
      await conn.migrate.latest({
        directory: path.join(__dirname, '../../knex/migrations')
      })
      logger.warn(`migrations applyed to: ${datasource}`)

      const { runDataSeed } = require('../../data/api')

      await runDataSeed(logger, conn, datasource)

      logger.warn(`data seed applyed to: ${datasource}`)
    },
    async listen(port) {
      httpServer = await app.listen({ port, signal: controller.signal })

      httpServer.on('error', err => {
        if (err.code === 'EADDRINUSE') {
          logger.error({ errorData: err }, `Port ${port} is already in use`)
        }
      })

      return {
        url: `http://0.0.0.0:${port}${server.graphqlPath}`
      }
    },
    async stop() {
      return Promise.all([
        httpServer.closeIdleConnections?.(),
        new Promise((resolve, reject) => {
          httpServer.close(err => {
            return err ? reject(err) : resolve()
          })
        }),
        server.stop()
      ]).then(() => controller.abort())
    }
  }
}

module.exports = { buildServer }