const {
  PROBLEMS_RESPONSES,
  SUCCES_CODE,
} = require("../../../domains/problems/index");
const {
  getJudgeAnalysis,
  countLines,
  countVariables,
  countDiversionCommands,
  countLogicalConnectives,
  countComparativeCommands,
  parseCode,
  SELECT_SOLUTION,
  calculateAvarege,
} = require("../../../domains/analysis");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function analyzeProblem(_, { input }, { database, user }) {
  const { problemId, languageId, code } = input;
  const { inputOutputTest } = await database("problems")
    .where({ id: problemId })
    .first(["input_output_test as inputOutputTest"]);

  try {
    const result = await getJudgeAnalysis({
      languageId,
      code,
      inputOutputTest,
    });

    const status = result.status.id;
    const response = PROBLEMS_RESPONSES[status] || PROBLEM_RESPONSE_DEFAULT;

    if (status !== SUCCES_CODE) {
      return { response };
    }

    const time = result?.time;
    const lines = countLines(code);
    const variables = countVariables(code);
    const diversions = countDiversionCommands(code);
    const logicalConnectives = countLogicalConnectives(code);
    const comparatives = countComparativeCommands(code);
    const { graph, nodes, edges } = parseCode(code);
    const cyclomaticComplexity = edges - nodes + 2;
    const average = calculateAvarege({
      cyclomaticComplexity,
      diversions,
      logicalConnectives,
      comparatives,
      variables,
      time,
      lines,
    });

    const [solution] = await database("solutions")
      .insert({
        language_id: languageId,
        problem_id: problemId,
        code,
        cyclomatic_complexity: cyclomaticComplexity,
        control_flow_commands: diversions,
        logical_operators: logicalConnectives,
        comparisons_operators: comparatives,
        variables,
        lines,
        execution_time_seconds: time,
        average,
        graph_nodes: nodes,
        graph_edges: edges,
        graph,
        user_id: user.id,
        updated_at: new Date(),
      })
      .onConflict(["user_id", "problem_id"])
      .merge()
      .returning(SELECT_SOLUTION);

    return {
      response,
      solution,
    };
  } catch (error) {
    console.log({ error });
  }

  return true;
}

module.exports = {
  analyzeProblem,
};
