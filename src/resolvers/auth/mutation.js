const { auth } = require("./mutations/auth");
const { createUser } = require("./mutations/createUser");
const { createUsers } = require("./mutations/createUsers");

module.exports = {
  auth,
  createUser,
  createUsers,
};
