exports.up = function (knex) {
  return knex.schema.createTable('language_connectives', (table) => {
    table.increments('id').primary();
    table.integer('language_id').references('id').inTable('languages').onDelete('CASCADE');
    table.string('connective').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('language_connectives');
};