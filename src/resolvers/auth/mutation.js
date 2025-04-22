const { auth } = require('./mutations/auth');
const { createUser } = require('./mutations/createUser');

module.exports = {
  auth,
  createUser
}