// src/knex.js
const knex = require('knex');
const knexConfig = require('../knexfile').development;  // Acesse o objeto 'development' do knexfile.js

// Cria uma instância do Knex com a configuração de desenvolvimento
const db = knex(knexConfig);

module.exports = db;  // Exporta a instância do Knex para ser usada em outros arquivos
