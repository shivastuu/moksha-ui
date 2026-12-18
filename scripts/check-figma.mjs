// Exercise the development plugin twice against a small in-memory Figma API adapter.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { defaultTheme } from '@moksha-ui/tokens';

const collections = [], variables = [], nodes = [], ids = new Map();
const node = type => {
  const obj = { type, id: String(nodes.length), parent: { id: 'page' }, children: [], bindings: {},
    appendChild(child) { child.parent = this; this.children.push(child); },
    resize(width, height) { Object.assign(this, { width, height }); },
    setBoundVariable(name, variable) { assert(variable); this.bindings[name] = variable; } };
  nodes.push(obj);
  return obj;
};
const figma = {
  root: { getPluginData: key => ids.get(key), setPluginData: (key,value) => ids.set(key,value) },
  currentPage: { id: 'page' }, viewport: { center: { x:0, y:0 }, scrollAndZoomIntoView() {} },
  showUI() {}, ui: {}, loadFontAsync: async () => {},
  getNodeByIdAsync: async id => nodes.find(n => n.id === id),
  createFrame: () => node('FRAME'), createComponent: () => node('COMPONENT'), createText: () => node('TEXT'),
  variables: {
    getLocalVariableCollectionsAsync: async () => collections, getLocalVariablesAsync: async () => variables,
    createVariableCollection(name) {
      const obj = { name, id: String(collections.length), defaultModeId: 'default' };
      collections.push(obj);
      return obj;
    },
    createVariable(name, owner, type) {
      const obj = { name, type, variableCollectionId: owner.id, setValueForMode(_, value) { this.value = value; } };
      variables.push(obj);
      return obj;
    },
    setBoundVariableForPaint(_, key, variable) { assert(variable); return { [key]: variable }; },
  },
};
const context = { figma, __html__: '' };
runInNewContext(readFileSync('tools/figma/code.js','utf8'), context);
const entries = values => Object.fromEntries(Object.entries(values).map(([k,v]) => [k,{ $value: typeof v === 'number' ? v + 'px' : v }]));
const theme = defaultTheme;
const payload = { light: entries(theme.themes.light.colors), dark: entries(theme.themes.dark.colors),
  spacing: entries(theme.foundations.space), fontSize: entries(theme.foundations.typography.fontSize),
  radius: entries(theme.foundations.radius), control: entries({ height:44, radius:12 }) };
await assert.rejects(context.syncKit('{}'));
assert.equal(variables.length, 0);
await context.syncKit(JSON.stringify(payload));
const count = variables.length;
const first = nodes.find(n => n.type === 'COMPONENT');
payload.light.primary.$value = '#ff0000';
payload.control.height.$value = '60px';
await context.syncKit(JSON.stringify(payload));
assert.equal(first.fills[0].color.value.r, 1);
assert.equal(first.bindings.height.value, 60);
assert.equal(collections.length, 3);
assert.equal(variables.length, count);
assert.equal(nodes.filter(n => n.type === 'COMPONENT').length, 12);
console.log(count, 'Figma variables updated across 12 component masters');
