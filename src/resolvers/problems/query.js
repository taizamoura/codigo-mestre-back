const { problems } = require('./queries/problems');
const { getProblem } = require('./queries/getProblem');
const { getRankingByProblem } = require('./queries/getRankingByProblem');
const { getSolution } = require('./queries/getSolution');

module.exports = {
  problems,
  getProblem,
  getRankingByProblem,
  getSolution,
}