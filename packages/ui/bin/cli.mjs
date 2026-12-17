#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync, lstatSync, readdirSync, copyFileSync, constants } from 'node:fs';
import { join } from 'node:path';
import { registry, find, slug } from './catalog.mjs';

const [command, arg] = process.argv.slice(2);
const help = 'moksha-ui init | add <component-or-recipe> | doctor | upgrade [--write]';
function main() {
  if (!command || command === '--help') return console.log(help, '\nRecipes', registry.recipes.join(', '));
  if (command === '--version') return console.log(registry.version);
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const deps = { ...pkg.devDependencies, ...pkg.dependencies };
  const framework = ['expo', 'next', 'react-native', 'vite'].find(name => deps[name]) ?? 'react';
  const native = ['expo', 'react-native'].includes(framework);
  const lock = { pnpm: 'pnpm-lock.yaml', yarn: 'yarn.lock', bun: 'bun.lock', npm: 'package-lock.json' };
  const manager = pkg.packageManager?.split('@')[0] ?? Object.keys(lock).find(name => existsSync(lock[name])) ?? (existsSync('bun.lockb') ? 'bun' : 'npm');
  const ts = existsSync('tsconfig.json') || !!deps.typescript;
  const root = existsSync('src') ? 'src' : '.';
  const dir = join(root, 'moksha');
  const theme = [root, '.', dir].flatMap(folder => ['theme', 'theme/index', 'moksha.theme'].flatMap(name =>
    ['ts', 'js', 'tsx', 'jsx'].map(ext => join(folder, name + '.' + ext)))).find(path => existsSync(path));
  const install = manager + (manager === 'npm' ? ' install' : ' add') + ' @moksha-ui/core @moksha-ui/tokens';
  function write(name, body, jsx = true) {
    for (const path of [root, dir]) if (existsSync(path) && lstatSync(path).isSymbolicLink()) throw Error('Refusing symlink ' + path);
    mkdirSync(dir, { recursive: true });
    const file = join(dir, name + (ts ? '.ts' : '.js') + (jsx ? 'x' : ''));
    writeFileSync(file, body, { flag: 'wx' });
    console.log('Created', file);
  }
  if (command === 'init' || command === 'doctor') {
    console.log({ framework, manager, language: ts ? 'TypeScript' : 'JavaScript', theme: theme ?? 'none', core: deps[registry.package] });
    if (!deps[registry.package]) console.log(install);
    if (command === 'doctor') {
      const problems = [];
      if (!deps.react) problems.push('Missing React');
      if (native && !deps['react-native']) problems.push('Missing React Native');
      if (!deps[registry.package]) problems.push('Missing @moksha-ui/core');
      if (deps.react && /^[~^]?1[0-8]\./.test(deps.react)) problems.push('Use React 19 or newer');
      if (native && /^[~^]?0\.(?:[0-7]?\d|8[0-6])\./.test(deps['react-native'])) problems.push('Use React Native 0.87 or newer');
      if (problems.length) { process.exitCode = 1; console.error(problems.join('\n')); }
      return;
    }
    if (!theme) write('theme', "import { createTheme } from '@moksha-ui/core/theme';\nexport const theme = createTheme({ brandColor: '#5046e5' });\n", false);
    const provider = join(dir, 'Provider.' + (ts ? 'tsx' : 'jsx'));
    if (!existsSync(provider)) {
      const local = !theme || theme.startsWith(dir + '/');
      write('Provider', "'use client';\nimport { MokshaProvider } from '@moksha-ui/core/theme';\n" +
        (local ? "import { theme } from './theme';\n" : "// Import your existing theme here and pass it to MokshaProvider.\n") +
        (ts ? "import type { ReactNode } from 'react';\n" : '') +
        '\nexport function Provider({ children }' + (ts ? ': { children: ReactNode }' : '') + ') {\n' +
        '  return <MokshaProvider ' + (local ? 'theme={theme} ' : '') + 'colorScheme="system">{children}</MokshaProvider>;\n}\n');
    }
    return console.log('Wrap your app in Provider from', provider);
  }
  if (command === 'add') {
    if (registry.recipes.includes(arg)) return write(arg, readFileSync(new URL('../recipes/' + arg + '.jsx', import.meta.url), 'utf8'));
    const component = find(arg);
    if (!component) throw Error('Unknown component or recipe. Run moksha-ui --help.');
    let code = component.example;
    if (native && code.includes('<div ref=')) code = code.replace("'use client';", "import { View } from 'react-native';").replace('<div ref=', '<View ref=').replace('</div>', '</View>');
    return write(slug(component.name), code);
  }
  if (command === 'upgrade') {
    // Only rewrite a single, unaliased named import on its own line. Skip ambiguous forms.
    if (arg && arg !== '--write') throw Error(help);
    if (lstatSync(root).isSymbolicLink()) throw Error('Refusing symlink ' + root);
    function scan(folder) {
      for (const item of readdirSync(folder, { withFileTypes: true })) {
        if (item.name.startsWith('.') || item.isSymbolicLink() || ['node_modules','lib','dist','build','coverage','ios','android'].includes(item.name)) continue;
        const path = join(folder, item.name);
        if (item.isDirectory()) { scan(path); continue; }
        if (!item.isFile() || !/\.[jt]sx?$/.test(item.name)) continue;
        const before = readFileSync(path, 'utf8');
        const after = before.replace(/^import \{ *(\w+) *\} from (['"])@moksha-ui\/core\2;?$/gm, (line, name) =>
          registry.components.includes(name) ? line.replace('@moksha-ui/core', '@moksha-ui/core/' + name) : line);
        if (before === after) continue;
        console.log(arg ? 'Migrating' : 'Would migrate', path);
        if (arg) {
          copyFileSync(path, path + '.moksha-backup', constants.COPYFILE_EXCL);
          writeFileSync(path, after);
        }
      }
    }
    return scan(root);
  }
  throw Error(help);
}
try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
