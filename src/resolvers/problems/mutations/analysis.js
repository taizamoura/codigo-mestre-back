const axios = require("axios");
require("dotenv").config();
const { PROBLEMS_RESPONSES } = require('../../../domains/problems/index')

const JUDGE0_URL = process.env.JUDGE0_API_URL;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function analyzeProblem(_, { input }, { database }) {
  const { problemId, languageId, code } = input;
  const { inputExample, outputExample } = await database("problems")
    .where({ id: problemId })
    .first([
      "input_example as inputExample",
      "output_example as outputExample",
    ]);

  try {
    const submission = await axios.post(
      `${JUDGE0_URL}/submissions/?base64_encoded=false&wait=false`,
      {
        language_id: languageId,
        source_code: code,
        stdin: inputExample,
        expected_output: outputExample,
      }
    );
    const { token } = submission.data;

    let result;
    while (true) {
      const res = await axios.get(`${JUDGE0_URL}/submissions/${token}`);
      result = res.data;
      if (result.status.id > 2) break;
      await delay(1000);
    }

    const status = result.status.id
    const response = PROBLEMS_RESPONSES[status] || PROBLEM_RESPONSE_DEFAULT;

    return {
      response,
    }

  } catch (error) {
    console.log({ error });
  }

  return true;
}

module.exports = {
  analyzeProblem,
};
