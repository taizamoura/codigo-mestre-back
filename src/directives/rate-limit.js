const { getDirective, MapperKind, mapSchema } = require('@graphql-tools/utils')
const { defaultFieldResolver } = require('graphql')
const { ValidationError } = require('../support')

function incrementCount(value) {
  if (!value || isNaN(value)) {
    return 1
  }

  return parseInt(value, 10) + 1
}

function determineTTL(remainingTTL, duration) {
  if (remainingTTL < 0) {
    return duration
  }

  return remainingTTL
}

function applyRateLimit(directiveName, schema) {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: fieldConfig => {
      const [directive] = getDirective(schema, fieldConfig, directiveName) || []

      if (!directive) {
        return
      }

      const { resolve = defaultFieldResolver } = fieldConfig
      const { limit, duration } = directive

      fieldConfig.resolve = async function (source, args, context, info) {
        const rateLimitKey = `${context.datasource}:${context.user?.id || context.ip}:${info.fieldName}`

        const [[, count], [, ttl]] = await context.redis
          .multi()
          .get(rateLimitKey)
          .ttl(rateLimitKey)
          .exec()

        const requestCount = incrementCount(count)
        const remainingTTL = determineTTL(ttl, duration)

        if (requestCount > limit) {
          return Promise.reject(
            ValidationError.build(
              `Muitas requisições, tente novamente em ${ttl} segundos`
            )
          )
        }

        await context.cache.set(rateLimitKey, requestCount, {
          ttl: remainingTTL
        })

        return resolve(source, args, context, info)
      }

      return fieldConfig
    }
  })
}

module.exports = applyRateLimit