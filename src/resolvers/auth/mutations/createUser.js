const argon2 = require("argon2");
const { first, upperCase } = require("lodash");

const { SELECT_USER } = require("../../../domains/user");

async function createUser(_, { data }, { database }) {
  const { name, admin } = data;
  const [firstName, lastName] = upperCase(name).split(" ");
  const password = `${first(firstName)}${first(lastName)}@`;

  return database("users")
    .insert({
      name,
      email: name,
      institution: "URI - SA",
      admin,
      password: await argon2.hash(password),
    })
    .returning(SELECT_USER)
    .then(([user]) => user);
}

module.exports = {
  createUser,
};
