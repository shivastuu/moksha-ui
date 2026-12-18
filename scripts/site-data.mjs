import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

cpSync('packages/ui/lib/registry', 'apps/docs/dist', { recursive: true });

// Render the same landing page at build time. Keep React external so the
// renderer and the application share a single copy, including their hooks.
const dir = mkdtempSync('apps/docs/.prerender-');
try {
  const outfile = join(dir, 'app.mjs');
  await build({
    entryPoints: ['apps/docs/showcase/main.tsx'], platform: 'node', bundle: true, format: 'esm',
    external: ['react', 'react-dom'], loader: { '.css': 'empty' }, outfile,
  });
  const { App } = await import(pathToFileURL(outfile).href);
  const markup = renderToString(createElement(App));
  const file = 'apps/docs/dist/index.html';
  const html = readFileSync(file, 'utf8');
  const target = '<div id="root"></div>';
  if (!html.includes(target)) throw new Error('Missing showcase root');
  writeFileSync(file, html.replace(target, () => '<div id="root">' + markup + '</div>'));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// The landing page has a single small stylesheet. Inline it so content can
// paint from the HTML response while the deferred React bundle downloads.
const page = 'apps/docs/dist/index.html';
const document = readFileSync(page, 'utf8');
const inline = document.replace(/<link rel="stylesheet"[^>]*href="\.\/assets\/([\w.-]+\.css)"[^>]*>/g,
  (_, stylesheet) => '<style>' + readFileSync(join('apps/docs/dist/assets', stylesheet), 'utf8') + '</style>');
if (inline === document) throw new Error('Missing landing page stylesheet');
writeFileSync(page, inline);
execFileSync('zip', ['-q', '-j', 'apps/docs/dist/moksha-figma.zip', ...['manifest.json', 'code.js', 'ui.html', 'README.md'].map(file => 'tools/figma/' + file)]);
