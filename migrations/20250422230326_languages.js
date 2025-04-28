exports.up = function (knex) {
  return knex.schema.createTable('languages', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.text('template').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at')
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('languages');
};