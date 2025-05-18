const { SELECT_SOLUTION } = require("../../../domains/analysis");

module.exports = {
  totalSolutions: async ({ id }, _, { database, user }) => {
    return database("solutions")
      .where({ problem_id: id })
      .whereNull("deleted_at")
      .count("id as total")
      .then(([result]) => {
        return result?.total;
      });
  },
  solution: async ({ id }, _, { database, user }) => {
    return database("solutions")
      .where({ problem_id: id, user_id: user.id })
      .first(SELECT_SOLUTION);
  },
};
