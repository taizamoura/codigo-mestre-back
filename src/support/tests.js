/**
 * Verifica se o código está sendo executado por uma suite de testes
 * @returns {boolean}
 */
const isTesting = () => {
  return process.env.JEST_WORKER_ID !== undefined
}

module.exports = { isTesting }