const argon2 = require("argon2");
const { DateTime } = require("luxon");
const { first, upperCase } = require("lodash");

const { SELECT_USER } = require("../../../domains/user");

async function createUser(_, { data }, { database }) {
  const { name, email, birthdate, institution } = data;
  const [firstName, lastName] = upperCase(name).split(' ')
  const [year] = birthdate.split('-')
  const password = `${first(firstName)}${first(lastName)}@${year}`

  return database('users').insert({
    name,
    email,
    birthdate,
    institution,
    password: await argon2.hash(password),
    creation_date_password: DateTime.now().toISO(),
  }).returning(SELECT_USER).then(([user]) => user)
}

module.exports = {
  createUser
};
