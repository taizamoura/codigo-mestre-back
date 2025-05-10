const { SELECT_USER } = require("../../../domains/user");

async function loadData(_, __, ctx) {
  return ctx.database("users").where({ id: ctx.user.id }).first(SELECT_USER);
}

module.exports = {
  loadData,
};
