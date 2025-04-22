const { get, isEmpty } = require("lodash")
const { buildConnector } = require("./database")
const { loadUser, getToken } = require("./user")
const graphqlQueryCompress = require("graphql-query-compress")
const { v4: uuid } = require("uuid")

const allowRequestLog = process.env.REQUEST_LOG
  ? process.env.REQUEST_LOG === "yes"
  : true;

const debugRequest = (logger, req) => {
  let query = "-empty-";

  try {
    const raw = get(req, ["body", "query"]);

    if (!isEmpty(raw)) {
      query = graphqlQueryCompress(raw);
    }
  } catch (error) {
    logger.warn(`Failed to compress query: ${error.message}`);
  }

  logger.debug(`New request (${req.url}): ${query}`);
};

const buildContext = ({ logger: rootLogger, loadDb }) => {
  return async ({ ctx }) => {
    const req = ctx.request;
    const datasource = req?.header?.datasource;
    const traceID = uuid();

    const logger = rootLogger.child({
      traceID,
      datasource: datasource || "unknown",
      operationName: req?.body?.operationName,
    });

    if (allowRequestLog) {
      debugRequest(logger, req);
    }

    const token = getToken(logger, req);
    const database = await loadDb(logger, datasource);

    const user = token ? await loadUser(logger, database, token) : null;

    if(!user) {
      logger.warn('Anonymous request')
    }

    return {
      user,
      database,
      datasource,
      traceID,
      logger: user ? logger.child({ currentUser: user.email }) : logger,
      ip: req.ip
    }
  };
};

module.exports = {
  buildContext,
  buildConnector,
}