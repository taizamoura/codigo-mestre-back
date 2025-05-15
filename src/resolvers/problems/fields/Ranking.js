module.exports = {
  user: async ({ userId }, _, { database }) => {
    return database("users").where({ id: userId }).first("*");
  },
};
