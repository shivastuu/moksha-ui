import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

function sources(map) {
  return map.sections ? map.sections.flatMap(section => sources(section.map)) : map.sources;
}

for (const platform of ['android', 'ios']) {
  const dir = join(process.argv[2], '_expo/static/js', platform);
  const maps = readdirSync(dir).filter(name => name.endsWith('.js.map'));
  assert(maps.length, 'Missing source map for ' + platform);
  const paths = maps.flatMap(name => sources(JSON.parse(readFileSync(join(dir, name)))));
  const ui = paths.filter(name => name.includes('/packages/ui/lib/module/'));
  assert(ui.some(path => path.endsWith('/Button.native.js')));
  assert(ui.some(path => path.endsWith('/ThemeProvider.native.js')));
  assert(paths.some(path => path.endsWith('/packages/tokens/dist/theme.js')));
  assert(!paths.some(path => path.includes('/node_modules/three/')));
  for (const path of ui) assert(!/\.web\.js$|\.css\.js$|\/prism\//.test(path), path);
  console.log(platform, ui.length, 'Moksha modules, shared tokens, no web components or CSS');
}
