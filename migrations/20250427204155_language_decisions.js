exports.up = function (knex) {
  return knex.schema.createTable('language_decisions', (table) => {
    table.increments('id').primary();
    table.integer('language_id').references('id').inTable('languages').onDelete('CASCADE');
    table.string('decision').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('language_decisions');
};