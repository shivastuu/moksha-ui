import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Button, MokshaProvider, validateForm } from '@moksha-ui/core';
import { components, registry } from '../packages/ui/bin/catalog.mjs';

const limits = { Combobox: 3400, CommandPalette: 5100, DateRangePicker: 7200, AmountField: 4300, AutoForm: 8500, DatePicker: 6800, PhoneField: 3600, Receipt: 4900, Select: 4200, TransactionRow: 4300 };
for (const { name, bytesGzip: size } of components) {
  const limit = limits[name] ?? 3072;
  assert(Math.max(size.addedWeb, size.addedNative) < limit, name + ' exceeded ' + limit + ' gzip bytes');
  if (name === 'Button') assert(Math.max(size.web, size.native) < 10000, 'Button plus provider exceeded 10 KB');
}
console.log(components.length, 'component budgets passed on both platforms');

const cwd = mkdtempSync(join(tmpdir(), 'moksha-'));
const run = (...args) => execFileSync(process.execPath, [resolve('packages/ui/bin/cli.mjs'), ...args], { cwd, encoding: 'utf8', stdio: 'pipe' });
try {
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({ dependencies: { react: '19', next: '16', [registry.package]: '*' } }));
  writeFileSync(join(cwd, 'tsconfig.json'), '{}');
  assert.match(run('doctor'), /next/);
  run('init');
  run('init');
  run('add', 'button');
  assert.throws(() => run('add', 'button'));
  assert.throws(() => run('add', '../package'));
  for (const recipe of registry.recipes) run('add', recipe);
  const path = join(cwd, 'Example.tsx');
  writeFileSync(path, "import { Button } from '@moksha-ui/core';\n");
  run('upgrade');
  assert(!existsSync(path + '.moksha-backup'));
  run('upgrade', '--write');
  assert.match(readFileSync(path, 'utf8'), /core\/Button/);
  assert(existsSync(path + '.moksha-backup'));
} finally { rmSync(cwd, { recursive: true, force: true }); }

const requests = [{ method: 'initialize' }, { method: 'tools/list' }, ...['list_components', 'get_component_props',
  'get_component_example', 'get_accessibility_rules', 'get_platform_support', 'generate_theme'].map(name =>
  ({ method: 'tools/call', params: { name, arguments: { name: 'Button', brandColor: '#225588' } } }))];
const input = requests.map((r, id) => JSON.stringify({ jsonrpc: '2.0', id, ...r })).join('\n') + '\n';
const mcp = spawnSync(process.execPath, ['packages/ui/bin/mcp.mjs'], { encoding: 'utf8', input });
assert.equal(mcp.status, 0, mcp.stderr);
const answers = mcp.stdout.trim().split('\n').map(line => JSON.parse(line));
assert.equal(answers.length, requests.length);
assert.equal(answers[1].result.tools.length, 6);
assert(answers.slice(2).every(r => r.result.content[0].text && !r.result.isError));
assert.match(answers[4].result.content[0].text, /core\/Button/);

for (const [label, iterations, work] of [
  ['SSR provider + button', 100, () => renderToString(h(MokshaProvider, { locale: 'en-US' }, h(Button, null, 'Pay')))],
  ['Exact decimal validation', 5000, () => validateForm([{ type: 'amount', name: 'x', max: '9007199254740993.5' }], { x: '9007199254740993.51' })],
]) {
  for (let i = 0; i < 10; i++) work();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) work();
  console.log(label, ((performance.now() - start) / iterations).toFixed(3), 'ms/op');
}
