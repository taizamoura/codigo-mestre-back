exports.up = function (knex) {
  return knex.schema.createTable("solutions", (table) => {
    table.increments("id").primary();
    table
      .integer("language_id")
      .references("id")
      .inTable("languages")
      .onDelete("CASCADE")
      .notNullable();

    table
      .integer("problem_id")
      .references("id")
      .inTable("problems")
      .onDelete("CASCADE")
      .notNullable();

    table.text("code").notNullable();
    table.integer("control_flow_commands").notNullable(); //
    table.integer("logical_operators").notNullable(); //
    table.integer("comparisons_operators").notNullable(); //
    table.integer("variables").notNullable(); //
    table.integer("lines").notNullable(); //
    table.float("execution_time_seconds").notNullable(); //
    table.integer("cyclomatic_complexity").notNullable();
    table.float("average").notNullable();
    table.integer("graph_nodes").notNullable();
    table.integer("graph_edges").notNullable();
    table.text("graph").notNullable(); //
    

    table
      .integer("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE")
      .notNullable();

    table.unique(['user_id', 'problem_id'])
    table.timestamp("updated_at");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("deleted_at");
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("language_diversion_commands");
};
