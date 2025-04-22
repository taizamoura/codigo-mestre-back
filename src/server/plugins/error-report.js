const { forEach, get, curry } = require('lodash')
const { ValidationError } = require('../../support')

const isApolloValidation = error => {
  return get(error, ['extensions', 'code']) === 'GRAPHQL_VALIDATION_FAILED'
}

const reportError = curry((logger, error) => {
  const originalError = error.originalError || error

  const reporter = 'didEncounterErrors:reportError'

  if (originalError instanceof ValidationError) {
    logger.warn(
      { reporter, resourceName: originalError.resourceName },
      error.message
    )
    return
  }

  if (isApolloValidation(error)) {
    logger.warn(
      { reporter, extensions: JSON.stringify(error.extensions) },
      error.message
    )
    return
  }

  logger.error({ reporter }, error.message)
})

const didEncounterErrors = async ({ context, errors }) => {
  forEach(errors, reportError(context.logger))
}

const errorReport = {
  requestDidStart() {
    return {
      didEncounterErrors
    }
  }
}

module.exports = { errorReport }