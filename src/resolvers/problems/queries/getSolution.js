const { SELECT_SOLUTION } = require("../../../domains/analysis");

async function getSolution(_, { solutionId }, { database }) {
  return database("solutions")
    .where({ id: solutionId })
    .first(SELECT_SOLUTION);
}

module.exports = {
  getSolution,
};
