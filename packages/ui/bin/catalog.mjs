import { readFileSync } from 'node:fs';
const read = file => JSON.parse(readFileSync(new URL('../lib/registry/' + file, import.meta.url)));
export const registry = read('registry.json');
export const components = read('components.json');
export const slug = name => name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
export const find = name => components.find(c => c.name === name || slug(c.name) === name);
