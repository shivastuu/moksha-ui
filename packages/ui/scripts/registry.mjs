import ts from 'typescript';
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { defaultTheme } from '@moksha-ui/tokens';
import { groups } from './groups.mjs';
import { examples, exampleSource } from './examples.mjs';

const pkg = JSON.parse(readFileSync('package.json'));
const program = ts.createProgram([pkg.types], { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ESNext, skipLibCheck: true, types: ['react'], strict: true });
const checker = program.getTypeChecker();
const entry = program.getSourceFile(pkg.types);
const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(entry));
const doc = symbol => ts.displayPartsToString(symbol.getDocumentationComment(checker));

async function measure(name, native, source = name, modules) {
  const path = source ? '@moksha-ui/core/' + source : '@moksha-ui/core';
  const contents = "export { ThemeProvider, createTheme } from '@moksha-ui/core/theme';" +
    (name && name !== 'ThemeProvider' ? "export { " + name + " } from '" + path + "';" : '');
  const result = await build({ stdin: { contents, resolveDir: process.cwd() }, platform: 'neutral', format: 'esm',
    conditions: [native ? 'react-native' : 'browser'], external: ['react', 'react-native'], metafile: true,
    write: false, minify: true, bundle: true });
  for (const file of Object.keys(result.metafile.inputs)) {
    if ((native ? /\.(web|css)\.js$/ : /\.native\.js$/).test(file) || /\/(prism|three|ibantools|libphonenumber-js)\//.test(file)) {
      throw new Error(path + ' loaded ' + file);
    }
  }
  if (modules) {
    const output = Object.values(result.metafile.outputs)[0];
    modules[native ? 'native' : 'web'] = Object.entries(output.inputs)
      .filter(([, stats]) => stats.bytesInOutput > 0)
      .map(([path, stats]) => ({ path: path.replace(/^lib\/module\//, ''), bytes: stats.bytesInOutput }))
      .sort((a, b) => b.bytes - a.bytes);
  }
  return gzipSync(result.outputFiles[0].contents).length;
}
const sizes = (name, source, modules) => Promise.all([measure(name, false, source, modules), measure(name, true, source, modules)]);
function promptFor(name, props, rules) {
  return [
    'Build a React 19 and React Native example with ' + name + ' from @moksha-ui/core/' + name + '.',
    'Wrap it in MokshaProvider from @moksha-ui/core/theme. Use shared theme tokens and locale settings.',
    'Use only the supported props below. Supply typed handlers and handle empty, invalid and disabled states where applicable.',
    ...rules, 'Include keyboard and device verification steps. Use demo data and avoid real credentials.',
    ...props.map(p => p.name + (p.required ? ' (required)' : '') + ' — ' + p.type),
  ].join('\n');
}
const base = await sizes();
const components = [];
for (const key of Object.keys(pkg.exports).filter(k => /^\.\/[A-Z]/.test(k)).sort()) {
  const name = key.slice(2);
  const symbol = exported.find(s => s.name === name);
  const signature = checker.getTypeOfSymbolAtLocation(symbol, entry).getCallSignatures()[0];
  const parameter = signature?.getParameters()[0];
  const props = parameter ? checker.getTypeOfSymbolAtLocation(parameter, entry).getProperties().map(prop => ({
    name: prop.name, required: !(prop.flags & ts.SymbolFlags.Optional),
    type: checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, entry)), description: doc(prop),
  })) : [];
  const defaults = examples[name];
  if (!defaults) throw new Error('Missing example for ' + name);
  for (const p of props) if (p.required && !(p.name in defaults)) throw new Error(name + ' requires ' + p.name);
  const modules = {};
  const [web, native] = await sizes(name, name, modules);
  const imports = [{ source: '@moksha-ui/core/' + name, web, native }];
  const paths = ['', ...Object.keys(groups).filter(key => groups[key].includes(name))];
  for (const path of paths) {
    const [web, native] = await sizes(name, path);
    imports.push({ source: '@moksha-ui/core' + (path ? '/' + path : ''), web, native });
  }
  const accessibility = [
    ...(props.some(p => p.name === 'accessibilityLabel') ? ['Provide a meaningful accessible name for icon-only and non-text content.'] : []),
    ...(props.some(p => p.name === 'label') ? ['Provide a visible label and check how a screen reader announces it.'] : []),
    ...(/Dialog|Menu|Drawer|Sheet|Popover/.test(name) ? ['Restore focus to the trigger on close. Check Escape and Android Back.'] : []),
    ...(/Field|Form|Select|DatePicker/.test(name) ? ['Announce errors, retain invalid drafts and avoid using placeholder text as the label.'] : []),
    'Check large text, contrast in both themes and reduced motion.',
  ];
  components.push({ name, description: doc(checker.getAliasedSymbol(symbol)), props, defaults, accessibility,
    platforms: { web: pkg.exports[key].default, native: pkg.exports[key]['react-native'] },
    bytesGzip: { web, native, addedWeb: Math.max(0, web - base[0]), addedNative: Math.max(0, native - base[1]) },
    modules, imports, prompt: promptFor(name, props, accessibility), example: exampleSource(name, defaults) });
}

mkdirSync('lib/registry', { recursive: true });
const save = (file, data) => writeFileSync('lib/registry/' + file, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n');
const recipes = readdirSync('recipes').filter(p => p.endsWith('.jsx')).map(p => p.slice(0, -4));
save('components.json', components);
save('prompts.json', Object.fromEntries(components.map(c => [c.name, { prompt: c.prompt, example: c.example }])));
save('registry.json', { version: pkg.version, package: pkg.name, recipes, components: components.map(c => c.name), exports: Object.keys(pkg.exports) });
save('design-tokens.json', defaultTheme);
const header = '# Moksha UI\n\nReact and React Native. Use the same provider and one direct import per component.\n' +
  'Use a client boundary for interactive Next.js examples. Keep payment amounts as decimal strings.\n' +
  'See [props](./components.json), [registry](./registry.json) and [tokens](./design-tokens.json).\n\n';
save('llms.txt', header + components.map(c => '- ' + c.name + ' — ' + c.description).join('\n'));
save('llms-full.txt', header + components.map(c => ['## ' + c.name, c.description, c.prompt, c.example,
  ...c.props.map(p => p.name + (p.required ? '' : '?') + ' ' + p.type + ' ' + p.description), ...c.accessibility].join('\n')).join('\n\n'));
console.log('Generated registry for', components.length, 'components');
