async function problems(_, __, ctx) {
  return ctx.database('problems').select([
    'id', 
    'title', 
    'description', 
    'category',
    'input_example as inputExample',
    'output_example as outputExample',
  ])
}

module.exports = {
  problems
};