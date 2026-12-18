// Reviewable API surface. Generate only after inspecting a deliberate contract change.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';

const root = 'packages/ui/';
const manifest = JSON.parse(readFileSync(root + 'package.json'));
const catalog = JSON.parse(readFileSync(root + 'lib/registry/components.json'));
const contracts = Object.entries(manifest.exports).filter(([, entry]) => entry.types);
const native = root + 'lib/typescript/src/index.native.d.ts';
const program = ts.createProgram([native, ...contracts.map(([, entry]) => root + entry.types)], {
  module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ESNext, types: ['react'], skipLibCheck: true, strict: true,
});
const checker = program.getTypeChecker();
function names(file) {
  const source = program.getSourceFile(file);
  assert(source, 'Missing declarations for ' + file);
  return checker.getExportsOfModule(checker.getSymbolAtLocation(source)).map(symbol => {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    return (target.flags & ts.SymbolFlags.Value ? '' : 'type ') + symbol.name;
  }).sort();
}
assert.deepEqual(names(native), names(root + manifest.types), 'Native and web public exports diverged');
const lines = contracts.map(([path, entry]) => path + ' [' + Object.keys(entry).sort().join(',') + '] ' +
  names(root + entry.types).join(', '));
for (const { name, props } of catalog) {
  const fields = props.map(p => p.name + (p.required ? '' : '?') + ': ' + p.type).sort();
  lines.push(name + ' { ' + fields.join('; ') + ' }');
}
const file = 'scripts/public-api.txt';
const text = lines.sort().join('\n') + '\n';
if (process.argv.includes('--update')) writeFileSync(file, text);
else {
  const old = readFileSync(file, 'utf8');
  if (old !== text) {
    const previous = new Set(old.trimEnd().split('\n'));
    const current = new Set(lines);
    const diff = [...previous].filter(line => !current.has(line)).map(line => '- ' + line)
      .concat(lines.filter(line => !previous.has(line)).map(line => '+ ' + line));
    throw Error('Review API changes before running npm run api:update\n' + diff.join('\n'));
  }
}
console.log(contracts.length, 'typed paths and', catalog.length, 'component prop contracts verified');
