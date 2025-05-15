async function getRankingByProblem(_, { problemId }, { database }) {
  return database("solutions")
    .where({ problem_id: problemId })
    .orderBy("average", "desc")
    .select([
      "user_id as userId",
      "average as score",
      "graph",
      database.raw("DENSE_RANK() OVER (ORDER BY average DESC) as rank"),
    ]);
}

module.exports = {
  getRankingByProblem,
};
