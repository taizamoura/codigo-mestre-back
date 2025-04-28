exports.up = function (knex) {
  return knex.schema.createTable('language_special_characters', (table) => {
    table.increments('id').primary();
    table.integer('language_id').references('id').inTable('languages').onDelete('CASCADE');
    table.string('special_character').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('language_special_characters');
};