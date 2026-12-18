import React, { useEffect, useState } from 'react';
import catalog from '../../../packages/ui/lib/registry/components.json';
import { templates, type Settings } from '../../shared/StudioPreview';

export type Item = typeof catalog[number];
export const sizes = (n: number) => (n / 1024).toFixed(2) + ' KiB';
const sources = import.meta.glob<string>('../../../packages/ui/recipes/*.jsx', { query: '?raw', import: 'default', eager: true });

export function Copy({ value, label }: { value: string; label: string }) {
  const [result, setResult] = useState('');
  return <button type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(value); setResult('Copied'); }
    catch { setResult('Select the code to copy manually'); }
    setTimeout(() => setResult(''), 2200);
  }}>{result || label}</button>;
}

export function NativeLink({ settings }: { settings: Settings }) {
  const [active, toggle] = useState(false);
  const [status, report] = useState('');
  const payload = JSON.stringify(settings);
  const local = location.origin === 'http://127.0.0.1:4178';
  useEffect(() => {
    if (!local || !active) return;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch('/__studio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload });
        report(response.status === 204 ? 'Settings sent to the Expo project' : 'Start the local Studio server');
      } catch { report('Connection lost. Restart the local Studio server.'); }
    }, 180);
    return () => clearTimeout(timer);
  }, [active, payload, local]);
  return <div className="native-note">
    <b>Live React Native preview</b>
    <p>From the repository, run npm run studio:link and npm run native in separate terminals after building the docs.
      Open the local link and enable sync. Metro refreshes your selected app on the connected device.</p>
    {local && <div className="tools"><button aria-pressed={active} onClick={async () => {
      if (active) {
        toggle(false);
        try {
          const res = await fetch('/__studio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'null' });
          report(res.status === 204 ? 'Sync off' : 'Could not reset preview');
        } catch { report('Stop the local server to reset the preview'); }
      } else toggle(true);
    }}>{active ? 'Stop sync' : 'Enable Expo sync'}</button><span role="status">{status}</span></div>}
  </div>;
}

export function TemplateTools({ settings }: { settings: Settings }) {
  const name = settings.template;
  const code = sources['../../../packages/ui/recipes/' + name + '.jsx']!;
  return <>
    <div className="tools"><strong>Starter app</strong><Copy value={code} label="Copy JSX" />
      <a download={name + '.jsx'} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(code)}>Download JSX</a></div>
    <pre>npx moksha-ui add {name}</pre>
    <details><summary>Source code</summary><pre>{code}</pre></details>
    <NativeLink settings={settings} />
  </>;
}

export function Bundles({ item, select }: { item: Item; select: (c: Item) => void }) {
  const [platform, set] = useState<'web'|'native'>('web');
  const [total, include] = useState(false);
  const [query, search] = useState('');
  const metric = (c: Item) => total ? c.bytesGzip[platform] : c.bytesGzip[platform === 'web' ? 'addedWeb' : 'addedNative'];
  const ranked = catalog.filter(c => c.name.toLowerCase().includes(query.toLowerCase())).sort((a,b) => metric(b) - metric(a));
  const max = ranked.length ? Math.max(1, metric(ranked[0]!)) : 1;
  return <>
    <h1>Bundle explorer</h1><p>Compare a single named export in minified, gzipped ESM. React and React Native are external.</p>
    <div className="tools">
      <button aria-pressed={platform === 'web'} onClick={() => set('web')}>Web</button>
      <button aria-pressed={platform === 'native'} onClick={() => set('native')}>React Native</button>
      <label><input type="checkbox" checked={total} onChange={e => include(e.target.checked)} /> Include theme</label>
    </div>
    <div className="import-cost">
      <strong>{item.name} · imports including theme</strong>
      {item.imports.map(path => <div key={path.source}><span>{path.source}</span>
        <b title={path[platform] + ' bytes'}>{sizes(path[platform])}</b></div>)}
      <div className="tools"><Copy label="Copy direct import" value={"import { " + item.name + " } from '@moksha-ui/core/" + item.name + "';"} /></div>
    </div>
    <details><summary>Included modules · {item.modules[platform].length}</summary>
      <p>Direct import plus theme, after tree shaking. Each row shows minified bytes before gzip.</p>
      <div className="import-cost">{item.modules[platform].map(m =>
        <div key={m.path}><span>{m.path}</span><b>{m.bytes.toLocaleString()} B</b></div>)}</div>
    </details>
    <p>Each import above includes ThemeProvider and createTheme. The ranking below can subtract that baseline.
      Shared code makes these measurements non-additive. Metro and production apps can produce different sizes.</p>
    <input className="filter" type="search" aria-label="Filter sizes" placeholder="Filter components" value={query} onChange={e => search(e.target.value)} />
    <div className="ranking">{ranked.map(c => <button key={c.name} aria-pressed={item.name === c.name} onClick={() => select(c)}>
      <span>{c.name}</span><i><i style={{ width: metric(c) / max * 100 + '%' }} /></i>
      <b title={metric(c) + ' bytes'}>{sizes(metric(c))}</b>
    </button>)}{!ranked.length && <p>No matching components</p>}</div>
  </>;
}

export function AssistantGuide({ item, code }: { item: Item; code: string }) {
  const [target, change] = useState('React and React Native');
  const integration = target === 'React Native' && code.includes('<div ref=') ?
    "import { View } from 'react-native';\n" + code.replace('<div ref=', '<View ref=').replace('</div>', '</View>') : code;
  const prompt = item.prompt.replace('React 19 and React Native', target) +
    (target === 'React Native' ? '\nUse only native primitives. Replace any HTML anchor wrapper with a View from react-native.' : '') +
    '\n\nIntegration example\n' + integration;
  return <>
    <h1>AI guide</h1><p>Generate an integration brief for {item.name}. Your current example and the published prop types are included.</p>
    <div className="tools">
      <select aria-label="Integration target" value={target} onChange={e => change(e.target.value)}>
        {['React and React Native', 'Next.js App Router', 'Vite with React 19', 'React Native'].map(t => <option key={t}>{t}</option>)}
      </select>
      <Copy value={prompt} label="Copy prompt" /><Copy value={integration} label="Copy example" />
    </div>
    <pre className="prompt">{prompt}</pre>
    <p>Use fictional inputs. Check the example before pasting it into another tool. This page does not send prompts to a model.</p>
    <div className="tools"><a href="./llms.txt">llms.txt</a><a href="./llms-full.txt">Full reference</a><a href="./prompts.json">All prompts</a></div>
    <details><summary>Starter integrations</summary>
      {Object.entries(templates).map(([id,t]) => <p key={id}><a href={'?studio=Button&view=templates&app=' + id}>{t.name}</a> · npx moksha-ui add {id}</p>)}
    </details>
  </>;
}
