const { problems } = require('./queries/problems');
const { getProblem } = require('./queries/getProblem');
const { getRankingByProblem } = require('./queries/getRankingByProblem');
const { getSolution } = require('./queries/getSolution');
const { getRanking } = require('./queries/getRanking');

module.exports = {
  problems,
  getProblem,
  getRankingByProblem,
  getSolution,
  getRanking,
}