const { curry } = require('lodash')
const { ValidationError, AppError } = require('../errors')

const getCodeAndMessage = (isError, errorObj) => {
  if (isError) {
    return {
      code: 'InternalError',
      message: 'An internal error occured'
    }
  }
  return errorObj
}

const executeLog = (logger, code, message, errorObj, isError) => {
  const context = { errorCode: code, ...(errorObj.context || {}) }

  if (isError) {
    return logger.error(context, `${message}: ${errorObj.message}`)
  }
  return logger.warn(context, message)
}

const logAndReject = (moduleName, mutationName, logger, errorObj) => {
  const isError = errorObj instanceof Error
  const { code, message } = getCodeAndMessage(isError, errorObj)
  const composedErrorCode = `${moduleName}.${mutationName}.${code}`

  executeLog(logger, composedErrorCode, message, errorObj, isError)

  if (isError) {
    return Promise.reject(AppError.build(composedErrorCode, message))
  }

  return Promise.reject(ValidationError.build(composedErrorCode, message))
}

module.exports = {
  logAndReject: curry(logAndReject, 4)
}