const { buildServer } = require('./server')
const { logger } = require('./support/logger')
const { onStop } = require('./support/signal')

require('./typedefs')

buildServer({ logger, redis })
  .then(server => {
    onStop(() => Promise.all([server.stop(), redis.disconnect()])) // Graceful kill
// console.log({aqui: server.listen(process.env.PORT || 3712)})
    // return server.listen({ 
    //   port: Number(process.env.PORT) || 3712,
    //   host: '0.0.0.0' // <- Isso permite acesso externo via seu IP
    // })
    return server.listen(process.env.PORT || 3712)

  })
  .then(({ url }) => {
    logger.info(
      { NODE_ENV: process.env.NODE_ENV },
      `🚀  Server ready at ${url}`
    )
    process.send && process.send('ready') // PM2: Graceful start
  })
  .catch(err => {
    logger.error(`🚨 Server error: ${err.message}`)
  })