import { readFileSync, writeFileSync } from 'node:fs';

// Bob emits a nested package boundary. Bundlers read sideEffects from the nearest package.json.
const path = new URL('../lib/module/package.json', import.meta.url);
const manifest = JSON.parse(readFileSync(path));
writeFileSync(path, JSON.stringify({ ...manifest, sideEffects: false }, null, 2) + '\n');

import { writeGroups } from './groups.mjs';
writeGroups(JSON.parse(readFileSync('package.json')).exports);
