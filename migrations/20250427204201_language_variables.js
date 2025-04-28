exports.up = function (knex) {
  return knex.schema.createTable('language_variables', (table) => {
    table.increments('id').primary();
    table.integer('language_id').references('id').inTable('languages').onDelete('CASCADE');
    table.string('variable').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('language_variables');
};