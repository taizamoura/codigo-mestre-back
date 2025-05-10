const { snakeCase, mapKeys } = require("lodash");
const { SELECT_PROBLEM } = require("../../../domains/problems");

async function createProblem(_, { input }, { database }) {
  const parsedKeysInput = mapKeys(input, (_, key) => snakeCase(key));

  return database("problems")
    .insert(parsedKeysInput)
    .returning(SELECT_PROBLEM)
    .then(([problem]) => problem);
}

module.exports = {
  createProblem,
};
