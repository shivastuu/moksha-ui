import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readFileSync, existsSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'esbuild';
import { Button, ThemeProvider, createTheme } from '@moksha-ui/core';
import { ThemeProvider as DirectProvider } from '@moksha-ui/core/theme';

const manifest = JSON.parse(readFileSync('packages/ui/package.json'));
for (const path of Object.values(manifest.exports).flatMap(entry => Object.values(typeof entry === 'string' ? [entry] : entry))) {
  assert(existsSync('packages/ui/' + path), 'Missing export ' + path);
}
assert.equal(ThemeProvider, DirectProvider);
const theme = createTheme({ brandColor: '#007055' });
const html = renderToString(h(ThemeProvider, { theme }, h(Button, null, 'Pay'), h(Button, null, 'Cancel')));
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('');
assert.equal(css.split('.ds-button{position:relative;').length, 2, 'Expected one copy of the button rules');
assert(!/\.ds-(bank-card|slide|receipt|otp|slider|dialog|field)\b/.test(css));
assert(css.includes('--ds-color-primary:'));
console.log('Button SSR CSS', Buffer.byteLength(css), 'bytes;', gzipSync(css).length, 'gzip');
assert(gzipSync(css).length < 11000, 'Button stylesheet grew unexpectedly');

for (const native of [false, true]) {
  for (const direct of [false, true]) {
    const contents = direct
      ? "export { Button } from '@moksha-ui/core/Button'; export { ThemeProvider, createTheme } from '@moksha-ui/core/theme';"
      : "export { Button, ThemeProvider, createTheme } from '@moksha-ui/core';";
    const { metafile, outputFiles } = await build({
      stdin: { contents, resolveDir: process.cwd() }, bundle: true, metafile: true, minify: true,
      write: false, format: 'esm', platform: 'neutral', conditions: native ? ['react-native'] : ['browser'],
      external: ['react', 'react-native'],
    });
    const modules = Object.keys(metafile.inputs);
    const used = Object.keys(Object.values(metafile.outputs)[0].inputs);
    const expected = native ? 'native' : 'web';
    assert(modules.some(p => p.endsWith('/Button.' + expected + '.js')));
    assert(modules.some(p => p.endsWith('/ThemeProvider.' + expected + '.js')));
    assert(modules.some(p => p.endsWith('/tokens/dist/theme.js')));
    for (const path of modules) {
      assert(!(native ? /\.(web|css)\.js$/ : /\.native\.js$/).test(path), path);
      assert(!/\/prism\/|\/three\//.test(path), path);
    }
    for (const path of used) {
      assert(!/\/(BankCard|TextField|SlideToConfirm|Receipt|DatePicker)\.(native|web|css)\.js$/.test(path), path);
    }
    if (direct) assert(!modules.some(p => p.endsWith('/module/index.' + (native ? 'native.' : '') + 'js')));
    console.log(expected, direct ? 'direct' : 'root', gzipSync(outputFiles[0].contents).length, 'bytes gzip');
  }
}
