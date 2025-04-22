const { Appsignal } = require("@appsignal/nodejs");

new Appsignal({
  active: true,
  name: 'CodigoMestre Graphql',
  pushApiKey: process.env.APP_SIGNAL_TOKEN,
  ignoreActions: [
    '/graphql/.well-known/apollo/server-health',
    'getUserSubscription',
  ],
  ignore_errors: ['AuthenticationError',  'ValidationError'],
});