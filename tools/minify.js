const fs = require('fs');
const { parseSync, transformFromAstSync } = require('@babel/core');

// Babel 6 (babili) kept the quote style of the first string literals; Babel 7 always prints double quotes.
function quoteStyle(ast, code) {
  let single = 0;
  let double = 0;
  for (const token of ast.tokens.filter((t) => t.type.label === 'string').slice(0, 3)) {
    if (code[token.start] === "'") single += 1; else double += 1;
  }
  return single > double ? 'single' : 'double';
}

const [input, output] = process.argv.slice(2);
const code = fs.readFileSync(input, 'utf-8');
const opts = { babelrc: false, configFile: false, parserOpts: { tokens: true } };
const ast = parseSync(code, opts);
const result = transformFromAstSync(ast, code, {
  ...opts,
  comments: false,
  presets: [require.resolve('babel-preset-minify')],
  generatorOpts: { jsescOption: { quotes: quoteStyle(ast, code) } },
});
fs.writeFileSync(output, `${result.code}\n`);
