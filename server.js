require('dotenv').config();
const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const knex = require('knex')(require('./knexfile').development);
const typeDefs = require('./src/schemas'); 
const resolvers = require('./src/resolvers');
const db = require('./src/knex');

const app = express();

const context = ({ req }) => {
  // Aqui, você pode passar qualquer dado relevante, como o banco de dados
  return {
    db, // Passando o Knex como parte do contexto
    user: req.user || null, // Caso tenha algum sistema de autenticação, pode adicionar o usuário aqui
  };
};

// Configuração do Apollo Server
const server = new ApolloServer({ typeDefs, resolvers, context });
async function startServer() {
  await server.start();
  server.applyMiddleware({ app });

  app.listen(4000, () => {
    console.log('🚀 Servidor rodando em http://localhost:4000/graphql');
  });
}

startServer();