#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { createTheme } from '@moksha-ui/tokens';
import { find, registry } from './catalog.mjs';

const fields = { get_component_props: 'props', get_component_example: 'example',
  get_accessibility_rules: 'accessibility', get_platform_support: 'platforms' };
const tools = ['list_components', ...Object.keys(fields), 'generate_theme'].map(name => {
  const key = name === 'generate_theme' ? 'brandColor' : name === 'list_components' ? null : 'name';
  return { name, description: name.replaceAll('_', ' ') + ' for Moksha UI',
    inputSchema: { type: 'object', additionalProperties: false, required: key ? [key] : [],
      properties: key ? { [key]: { type: 'string', ...(key === 'brandColor' ? { pattern: '^#[0-9a-fA-F]{6}$' } : {}) } } : {} } };
});

function call(name, args) {
  if (name === 'list_components') return registry.components;
  if (name === 'generate_theme' && /^#[a-f\d]{6}$/i.test(args.brandColor)) return createTheme({ brandColor: args.brandColor });
  const component = find(args.name);
  if (component && Object.hasOwn(fields, name)) return component[fields[name]];
  throw Error('Unknown component, tool or invalid brand color');
}

const send = data => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...data }) + '\n');
for await (const line of createInterface({ input: process.stdin })) {
  let request;
  try { request = JSON.parse(line); }
  catch { send({ id: null, error: { code: -32700, message: 'Parse error' } }); continue; }
  if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    send({ id: null, error: { code: -32600, message: 'Invalid request' } }); continue;
  }
  const { id, method, params } = request;
  if (id === undefined) continue;
  if (method === 'initialize') {
    const versions = ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'];
    send({ id, result: { protocolVersion: versions.includes(params?.protocolVersion) ? params.protocolVersion : versions.at(-1),
      capabilities: { tools: {} }, serverInfo: { name: 'moksha-ui', version: registry.version } } });
  } else if (method === 'ping') send({ id, result: {} });
  else if (method === 'tools/list') send({ id, result: { tools } });
  else if (method === 'tools/call') {
    try {
      const value = call(params.name, params.arguments ?? {});
      send({ id, result: { content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }] } });
    } catch (error) { send({ id, result: { isError: true, content: [{ type: 'text', text: error.message }] } }); }
  } else send({ id, error: { code: -32601, message: 'Method not found' } });
}
