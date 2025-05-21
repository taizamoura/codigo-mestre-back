const argon2 = require("argon2");
const { first, upperCase } = require("lodash");

const { SELECT_USER } = require("../../../domains/user");

async function createUsers(_, { data }, { database }) {
  const parsedData = data.map(async (user) => {
    return {
      name: user.name,
      email: user.user,
      institution: "URI - SA",
      admin: user.admin,
      sex: user.sex,
      password: await argon2.hash(user.user),
    };
  });

  const users = await Promise.all(parsedData);

  return database("users")
    .insert(users)
    .returning(SELECT_USER)
    .then((user) => user);
}

module.exports = {
  createUsers,
};
