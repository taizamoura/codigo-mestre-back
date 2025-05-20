
exports.up = function (knex) {
  return knex.schema.createTable('problems', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.text('description').notNullable();
    table.enum('category', ['beginner','intermediate','advanced']).notNullable();

    table.jsonb('input_output_example').notNullable(); // Exemplo de entrada e saída
    table.jsonb('input_output_test').notNullable();     // Entrada real usada no teste

    table.integer('time_limit').defaultTo(2);        // Tempo limite opcional (em segundos)
    table.integer('memory_limit').defaultTo(128);    // Memória limite opcional (em MB)

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at')
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('problems');
};