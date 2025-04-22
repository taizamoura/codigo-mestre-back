const buildFactories = () => {
  return {
    permissions,
  }
}

const buildServices = (factories, {database, datasource, logger}) => {
  const localCache = new Map()

  const fromBuilders = name => {
    const builder = factories[name]

    return builder ? builder({database, datasource, logger}) : null
  }

  return new Proxy({}, {
    get(_, prop) {
      if(!localCache.has(prop)) {
        localCache.set(prop, fromBuilders(prop))
      }

      return localCache.get(prop)
    }
  })
}

const serviceManager = (config) => {
  const factories = buildFactories()

  const serviceContainer = new Map()
  
  return {
    build: ({database, datasource, logger}) => {
      if( !serviceContainer.has(datasource) ) {
        serviceContainer.set(datasource, buildServices(factories, {database, datasource, logger}))
      }

      return serviceContainer.get(datasource)
    }

  }
}

module.exports = { buildServices, serviceManager }