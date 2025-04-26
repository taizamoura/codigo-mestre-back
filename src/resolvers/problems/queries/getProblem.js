const { SELECT_PROBLEM } = require("../../../domains/problems");

async function getProblem(_, { id }, ctx) {
  return ctx.database("problems").where({ id: id }).first(SELECT_PROBLEM);
}

module.exports = {
  getProblem,
};
