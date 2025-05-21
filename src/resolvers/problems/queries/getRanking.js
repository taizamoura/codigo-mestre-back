async function getRanking(_, __, { database }) {
  return database("solutions")
    .orderBy("score", "asc")
    .groupBy([
      "user_id",
    ])
    .select([
      "user_id as userId",
      database.raw(
        `DENSE_RANK() OVER (ORDER BY 
          AVG(average) ASC, 
          AVG(cyclomatic_complexity) ASC,
          AVG(control_flow_commands) ASC,
          AVG(logical_operators) ASC,
          AVG(comparisons_operators) ASC,
          AVG(variables) ASC,
          AVG(lines) ASC,
          AVG(execution_time_seconds) ASC)
         as rank`
      ),
      database.raw("AVG(average) as score"),
    ]);
}

module.exports = {
  getRanking,
};
