const { defaultFieldResolver } = require('graphql')
const { getDirective, MapperKind, mapSchema } = require('@graphql-tools/utils')
const { AuthenticationError } = require('apollo-server-core')

function needAuth(directiveName, schema) {
  const typeDirectiveArgumentMaps = {}

  return mapSchema(schema, {
    [MapperKind.TYPE]: type => {
      const [authDirective] = getDirective(schema, type, directiveName) || []

      if (authDirective) {
        typeDirectiveArgumentMaps[type.name] = authDirective
      }

      return undefined
    },
    [MapperKind.OBJECT_FIELD]: (fieldConfig, _, typeName) => {
      const authDirective =
        getDirective(schema, fieldConfig, directiveName)?.[0] ??
        typeDirectiveArgumentMaps[typeName]

      const allowGuestDirective = getDirective(
        schema,
        fieldConfig,
        'allowGuest'
      )

      if (authDirective) {
        const { resolve = defaultFieldResolver } = fieldConfig

        fieldConfig.resolve = function (source, args, context, info) {
          if (allowGuestDirective) {
            return resolve(source, args, context, info)
          }

          const { user } = context

          if (!user) {
            return Promise.reject(new AuthenticationError('not authenticated'))
          }

          return resolve(source, args, context, info)
        }

        return fieldConfig
      }
    }
  })
}

module.exports = needAuth