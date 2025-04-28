async function languages(_, __, ctx) {
  return ctx.database('languages').select(['id', 'name', 'template'])
}

module.exports = {
  languages
};