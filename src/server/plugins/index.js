const { errorReport } = require('./error-report')
const {
  ApolloServerPluginLandingPageProductionDefault
} = require('apollo-server-core')

const list = [errorReport]

if (process.env.NODE_ENV !== 'production') {
  list.push(ApolloServerPluginLandingPageProductionDefault({ embed: true }))
}

if (process.env.NEWRELIC_KEY) {
  list.push(require('@newrelic/apollo-server-plugin'))
}

module.exports = list