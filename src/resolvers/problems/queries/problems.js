const { SELECT_PROBLEM } = require("../../../domains/problems");

async function problems(_, __, ctx) {
  return ctx.database("problems").select(SELECT_PROBLEM).orderBy("id", "asc");
}

module.exports = {
  problems,
};