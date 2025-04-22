const { isEmpty, curry } = require("lodash");
const { DateTime } = require("luxon");

const { ValidationError, AppError, PermissionError } = require("../../support");


const updateLastLogin = async (database, user) => {
  const data = {
    dataLogin: DateTime.now().toISO(),
    userId: user.id,
  };

  await database("users")
    .where({ id: user.id })
    .update({ last_login: DateTime.now().toISO() });
};

const getUser = async (database, logger, email) => {
  try {
    const user = await database("users")
      .where({ email })
      .whereNull("deleted_at")
      .first([
        "id",
        "email",
        "name",
        "creation_date_password as creationDatePassword",
        "password_validity as passwordValidity",
        "password"
      ]);

    return user;
  } catch (error) {
    logger.error(`Failed to connect to the database error: ${error.message}`);

    return Promise.reject(
      AppError.build("unexpected", "Error establishing a database connection")
    );
  }
};

/**
 * Função que checa se um grupo de permissões existe. Usado para validar zonas e rotinas
 * @param {String[]} list - Lista de permissões a serem buscadas
 * @param {Logger} logger
 * @param {String} datasource
 * @param {Function} loader
 *  - Função que checa se o usuário possui as permissões
 *  - Recebe id do usuário e a lista de permissões requeridas como parâmetros
 *  - Retorna um booleano
 *  Obs: Geralmente são usadas as funções hasRoutines ou hasZones do serviço de permissões
 * @param {User} user - Objeto de usuário do contexto
 * @returns Undefined ou promessa rejeitada, caso não encontre alguma permissão
 *
 * @example
 *  checkList(['editar_animais'], logger, datasource, services.permissions.hasZones.bind(services.permissions), user)
 */
const checkList = curry(
  async (list, logger, datasource, loader, user, message = "invalidZones") => {
    if (isEmpty(list)) {
      return;
    }

    const hasPermissions = await loader(user.id, list);

    if (!hasPermissions) {
      logger.warn(
        {
          datasource,
          userId: user.id,
          userName: user.nome,
          email: user.email,
          needs: list,
        },
        "user missing permissions"
      );

      return Promise.reject(PermissionError.build(`seg.${message}`));
    }
  }
);

module.exports = {
  updateLastLogin,
  getUser,
  checkList,
};
