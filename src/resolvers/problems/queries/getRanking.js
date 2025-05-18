async function getRanking(_, __, { database }) {
  return database("solutions")
    .orderBy("score", "desc")
    .groupBy(["user_id"])
    .select([
      "user_id as userId",
      database.raw("DENSE_RANK() OVER (ORDER BY SUM(average) DESC) as rank"),
      database.raw("SUM(average) as score"),
    ]);
}

module.exports = { 
  getRanking,
};
