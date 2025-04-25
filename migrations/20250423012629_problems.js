
exports.up = function (knex) {
  return knex.schema.createTable('problems', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.text('description').notNullable();
    table.enum('category', ['beginner','intermediate','advanced']).notNullable();

    table.text('input_example').notNullable();       // Exemplo de entrada
    table.text('output_example').notNullable();      // Exemplo de saída
    table.text('input_test').notNullable();          // Entrada real usada no teste
    table.text('expected_output').notNullable();     // Saída esperada no teste
    table.integer('time_limit').defaultTo(2);        // Tempo limite opcional (em segundos)
    table.integer('memory_limit').defaultTo(128);    // Memória limite opcional (em MB)

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at')
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('problems');
};