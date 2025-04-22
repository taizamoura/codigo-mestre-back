const { main } = require('../src/app')

if(
  process.env.NODE_ENV ==='development' &&
  process.env.TRACING ===  'opentl'
) {
  require('./tracing')
}

if(process.env.NODE_ENV !== 'development') {
  const { Appsignal } = require('@appsignal/nodejs')

  new Appsignal({
    active: true,
    name: 'Partithura Graphql',
    pushApiKey: process.env.APP_SIGNAL_TOKEN,
    ignoreActions: [
      '/graphql/.well-known/apollo/server-health',
      'getUserSubscription'
    ],
    ignoreErrors: ['AuthenticationError', 'ValidationError']
  })
}



main().catch(err => {
  console.log({ err })
})