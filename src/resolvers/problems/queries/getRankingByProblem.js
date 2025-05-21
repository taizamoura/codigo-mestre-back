const { SELECT_SOLUTION } = require("../../../domains/analysis");

async function getRankingByProblem(_, { problemId }, { database }) {
  return database("solutions")
    .where({ problem_id: problemId })
    .orderBy("average", "asc")
    .orderBy("cyclomatic_complexity", "asc")
    .orderBy("control_flow_commands", "asc")
    .orderBy("logical_operators", "asc")
    .orderBy("comparisons_operators", "asc")
    .orderBy("variables", "asc")
    .orderBy("lines", "asc")
    .orderBy("execution_time_seconds", "asc")
    .select([
      ...SELECT_SOLUTION,
      database.raw(
        `DENSE_RANK() OVER (ORDER BY 
          average ASC, 
          cyclomatic_complexity ASC,
          control_flow_commands ASC,
          logical_operators ASC,
          comparisons_operators ASC,
          variables ASC,
          lines ASC,
          execution_time_seconds ASC)
         as rank`
      ),
    ]);
}

module.exports = {
  getRankingByProblem,
};
