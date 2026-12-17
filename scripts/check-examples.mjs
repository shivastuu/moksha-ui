import { mkdtempSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { components, registry } from '../packages/ui/bin/catalog.mjs';

const dir = mkdtempSync('.examples-');
try {
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ extends: '../tsconfig.base.json',
    compilerOptions: { lib: ['DOM','ES2022'], types: ['react'] } }));
  for (const c of components) writeFileSync(join(dir, c.name + '.tsx'), c.example);
  for (const recipe of registry.recipes) copyFileSync('packages/ui/recipes/' + recipe + '.jsx', join(dir, recipe + '.tsx'));
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', dir, '--noEmit'], { stdio: 'inherit' });
  console.log('Type checked', components.length, 'examples and', registry.recipes.length, 'recipes');
} finally { rmSync(dir, { recursive: true, force: true }); }
