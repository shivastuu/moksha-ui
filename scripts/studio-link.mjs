import { preview } from 'vite';
import { writeFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';

const port = 4178;
const address = '127.0.0.1:' + port;
const file = resolve('apps/native-demo/studio.generated.json');
function save(state) {
  writeFileSync(file + '.tmp', JSON.stringify(state) + '\n');
  renameSync(file + '.tmp', file);
}
function valid(s) {
  const limits = { size: [12,22], gap: [4,24], height: [36,64], radius: [0,32], motion: [0,500], region: [0,4] };
  return s && Object.keys(s).length === 12 && /^#[0-9a-f]{6}$/i.test(s.brand) && typeof s.brand === 'string'
    && ['system-ui','Georgia','monospace','Arial'].includes(s.font)
    && ['light','dark','system'].includes(s.scheme)
    && ['banking','authentication','analytics-dashboard','store-checkout'].includes(s.template)
    && typeof s.rtl === 'boolean' && typeof s.flat === 'boolean'
    && Object.entries(limits).every(([k,[min,max]]) => Number.isInteger(s[k]) && s[k] >= min && s[k] <= max);
}
const server = await preview({
  configFile: false, root: 'apps/docs', preview: { host: '127.0.0.1', port, strictPort: true, cors: false },
  plugins: [{ name: 'native-theme-link', configurePreviewServer(server) {
    server.middlewares.use('/__studio', async (req, res) => {
      if (req.method !== 'POST' || req.headers.host !== address || req.headers.origin !== 'http://' + address ||
          req.headers['content-type'] !== 'application/json') return res.writeHead(403).end();
      try {
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 1024) return res.writeHead(413).end();
        }
        const data = JSON.parse(body);
        if (data !== null && !valid(data)) return res.writeHead(400).end();
        save(data ?? {});
        res.writeHead(204).end();
      } catch { res.writeHead(400).end(); }
    });
  } }],
});
console.log('Open http://' + address + '/?studio=Button&view=templates and enable Expo sync.');
for (const event of ['SIGINT','SIGTERM']) process.once(event, () => {
  save({});
  server.httpServer.close(() => process.exit(0));
});
