const jwt = require("jsonwebtoken");
const argon2 = require("argon2");
const {
  auth: { JWT_KEY },
} = require("../../infra/config");
const { ValidationError } = require("../../support");
const { getUser, checkIfPasswordExpired, updateLastLogin } = require("./utils");

const attemptLogin = async ({ database, logger }, { email, password }) => {
  const user = await getUser(database, logger, email);
  
  if (!user) {
    logger.warn(`User not found: ${email}`);
    return Promise.reject(
      ValidationError.build("invalidParameter", "Invalid credentials")
    );
  }

  const isValidPassword = await argon2.verify(user.password, password);

  if (!isValidPassword) {
    logger.warn(`Password not match: ${email}`);
    return Promise.reject(
      ValidationError.build("invalidParameter", "Invalid credentials")
    );
  }

  await updateLastLogin(database, user);

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_KEY, {
    expiresIn: "10h",
  });
  
  return { token, user };
};

module.exports = { attemptLogin };
