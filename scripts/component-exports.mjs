// Keep direct imports narrow even in bundlers that evaluate every re-export in a barrel.
import { readFileSync, writeFileSync } from 'node:fs';
import { groups } from '../packages/ui/scripts/groups.mjs';
const file = 'packages/ui/package.json';
const pkg = JSON.parse(readFileSync(file));
const entry = readFileSync('packages/ui/src/index.ts', 'utf8');
const native = readFileSync('packages/ui/src/index.native.ts', 'utf8');
const paths = {};
for (const [, names, path] of entry.matchAll(/export \{ ([^}]+) \} from '\.\/(.+)\.web';/g)) {
  if (!native.includes("export { " + names + " } from './" + path + ".native';")) {
    throw new Error('Missing matching native export for ' + names);
  }
  for (const name of names.split(', ')) {
    paths['./' + name] = {
      types: './lib/typescript/src/' + path + '.web.d.ts',
      'react-native': './lib/module/' + path + '.native.js',
      default: './lib/module/' + path + '.web.js',
    };
  }
}
paths['./theme'] = {
  types: './lib/typescript/src/theme/index.d.ts',
  'react-native': './lib/module/theme/index.native.js',
  default: './lib/module/theme/index.js',
};
for (const group of Object.keys(groups)) {
  paths['./' + group] = {
    types: './lib/typescript/src/' + group + '.web.d.ts',
    'react-native': './lib/module/' + group + '.native.js',
    default: './lib/module/' + group + '.web.js',
  };
}
for (const name of ['locales/ar', 'locales/de', 'locales/en', 'international']) {
  const target = name === 'international' ? 'inputs/international' : name;
  paths['./' + name] = { types: './lib/typescript/src/' + target + '.d.ts', default: './lib/module/' + target + '.js' };
}
pkg.exports = { '.': pkg.exports['.'], ...paths, './prism': pkg.exports['./prism'], './package.json': './package.json' };
const json = JSON.stringify(pkg, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (json !== readFileSync(file, 'utf8')) throw new Error('Run node scripts/component-exports.mjs');
} else writeFileSync(file, json);
