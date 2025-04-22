exports.up = function (knex) {
  return knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('email').unique().notNullable();
    table.string('name').notNullable();
    table.date('birthdate').notNullable();
    table.string('institution').notNullable();
    table.string('password').notNullable();
    table.date('creation_date_password').notNullable();
    table.integer('password_validity');
    table.timestamp('last_login');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at')
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('users');
};