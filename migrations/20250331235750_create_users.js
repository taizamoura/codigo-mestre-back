exports.up = function (knex) {
  return knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('email').unique().notNullable();
    table.string('name').notNullable();
    table.string('institution').notNullable();
    table.boolean('admin').defaultTo(false);
    table.string('password').notNullable();
    table.enum('sex', ['F', 'M']).notNullable();
    table.timestamp('last_login');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at')
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('users');
};