const buildOnHealthCheck = ({ logger: parentLogger }) => {
  const logger = parentLogger.child({ action: "health-check" });

  return async () => {
    try {
      await Promise.all([caches.store.getCliente().ping()]);

      logger.info("Health check OK");
    } catch (error) {
      logger.error("Health check failed", { error });
      return Promise.reject(error);
    }
  };
};

module.exports = { buildOnHealthCheck };
