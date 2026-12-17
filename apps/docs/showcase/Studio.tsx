import React, { useMemo, useRef, useState } from 'react';
import * as UI from '@moksha-ui/core';
import { contrastRatio, createTheme, type ThemeDefinition } from '@moksha-ui/core/theme';
import { ar } from '@moksha-ui/core/locales/ar';
import { de } from '@moksha-ui/core/locales/de';
import catalog from '../../../packages/ui/lib/registry/components.json';
import { exampleSource } from '../../../packages/ui/scripts/examples.mjs';
import './studio.css';

type Item = typeof catalog[number];
const regions = [
  { locale: 'en-US', currency: 'USD' }, { locale: 'en-IN', currency: 'INR' },
  { locale: 'de-DE', currency: 'EUR', messages: de }, { locale: 'ar-AE', currency: 'AED', messages: ar },
  { locale: 'ja-JP', currency: 'JPY' },
];
const pretty = (value: unknown) => JSON.stringify(value, null, 2);
const sizes = (n: number) => (n / 1024).toFixed(2) + ' KiB';

class Boundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p role="alert">Invalid props. Edit or reset the example.</p> : this.props.children; }
}

function Example({ item, props }: { item: Item; props: Record<string, unknown> }) {
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const Component = (UI as Record<string, unknown>)[item.name] as React.ComponentType<Record<string, unknown>>;
  function resolve(value: unknown): unknown {
    if (value === '$action') return () => setMessage('Action received');
    if (value === '$tabIcon') return () => <UI.Text>◆</UI.Text>;
    if (value === '$text') return <UI.Text>Account details</UI.Text>;
    if (value === '$icon') return <UI.Text>+</UI.Text>;
    if (value === '$card') return <UI.BankCard holder="Alex Morgan" expiry="08/30" last4="4821" />;
    if (value === '$button') return <UI.Button>Help</UI.Button>;
    if (value === '$anchor') return anchor;
    if (value === '$close') return () => setOpen(false);
    if (Array.isArray(value)) return value.map(resolve);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v)]));
    return value;
  }
  const resolved = resolve(props) as Record<string, unknown>;
  if (props.onClose) resolved.open = open;
  return <>
    {props.onClose ? <div ref={anchor}><UI.Button onPress={() => setOpen(true)}>{'Open ' + item.name}</UI.Button></div> : null}
    <Component {...resolved} />
    {message && <div role="status">{message}</div>}
  </>;
}

function exportTheme(theme: ThemeDefinition, format: string) {
  const { light, dark } = theme.themes;
  const { radius, space, typography } = theme.foundations;
  const tokens = (values: Record<string, unknown>, type: string) => Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, { $type: type, $value: type === 'dimension' ? v + 'px' : v }]));
  const px = (values: Record<string, number>) => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v + 'px']));
  const css = (scope: string, prefix: string, values: object) => scope + ' {\n' + Object.entries(values).map(([k, v]) =>
    '  --ds-' + prefix + '-' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ': ' + v + ';').join('\n') + '\n}\n';
  if (format === 'CSS') return css(':root', 'color', light.colors) + css('[data-ds-scheme="dark"]', 'color', dark.colors) +
    css(':root', 'space', px(space)) + css(':root', 'radius', px(radius)) + css(':root', 'font-size', px(typography.fontSize));
  if (format === 'Tailwind') return 'export default ' + pretty({ theme: { extend: { colors: light.colors, spacing: px(space), borderRadius: px(radius) } } });
  if (format === 'Figma tokens') return pretty({ light: tokens({ ...light.colors }, 'color'), dark: tokens({ ...dark.colors }, 'color'),
    spacing: tokens(space, 'dimension'), radius: tokens(radius, 'dimension'), fontSize: tokens(typography.fontSize, 'dimension') });
  if (format === 'JSON') return pretty(theme);
  return (format === 'TypeScript' ? "import type { ThemeDefinition } from '@moksha-ui/core/theme';\nexport const theme: ThemeDefinition = " : 'export const theme = ') + pretty(theme) + ';\n';
}

function Copy({ value, label }: { value: string; label: string }) {
  const [result, setResult] = useState('');
  return <button onClick={async () => {
    try { await navigator.clipboard.writeText(value); setResult('Copied'); }
    catch { setResult('Select the code to copy manually'); }
    setTimeout(() => setResult(''), 2200);
  }}>{result || label}</button>;
}

export function Studio({ initial }: { initial: string }) {
  const [item, setItem] = useState(catalog.find(c => c.name === initial) ?? catalog.find(c => c.name === 'Button')!);
  const [draft, setDraft] = useState(pretty(item.defaults));
  const [query, setQuery] = useState('');
  const [scheme, setScheme] = useState<'light' | 'dark' | 'system'>('light');
  const [brand, setBrand] = useState('#5046e5');
  const [region, setRegion] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [font, setFont] = useState('system-ui');
  const [size, setSize] = useState(16);
  const [gap, setGap] = useState(12);
  const [radius, setRadius] = useState(14);
  const [height, setHeight] = useState(44);
  const [motion, setMotion] = useState(250);
  const [flat, setFlat] = useState(false);
  const [format, setFormat] = useState('TypeScript');
  const theme = useMemo(() => {
    const shadows = { sm: 'none', md: 'none', lg: 'none' };
    const md = { height, fontSize: size, paddingX: gap };
    return createTheme({ brandColor: brand, shadows: flat ? { light: shadows, dark: shadows } : {},
      foundations: { typography: { fontFamily: { web: font }, fontSize: { md: size }, textStyles: { body: { fontSize: size } } },
        space: { md: gap, lg: gap + 4 }, radius: { md: radius, lg: radius },
        motion: { duration: { normal: motion, fast: Math.round(motion * 0.6), slow: Math.round(motion * 1.4) } } },
      components: { button: { radius, sizes: { md } }, field: { radius, sizes: { md } } } });
  }, [brand, font, size, gap, height, radius, motion, flat]);
  const exported = useMemo(() => exportTheme(theme, format), [theme, format]);
  const matching = catalog.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()));
  const bytes = item.bytesGzip;
  const selected = regions[region]!;
  let props: Record<string, unknown> | undefined;
  try {
    const parsed = JSON.parse(draft);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) &&
        Object.keys(parsed).every(k => item.props.some(p => p.name === k)) &&
        item.props.every(p => !p.required || Object.hasOwn(parsed, p.name))) props = parsed;
  } catch { /* Show a local editing hint below. */ }
  const code = props ? exampleSource(item.name, props) : item.example;
  const select = (next: Item) => {
    setItem(next); setDraft(pretty(next.defaults));
    history.replaceState(null, '', '?studio=' + next.name);
  };
  const range = (title: string, value: number, set: (v: number) => void, min: number, max: number) =>
    <label>{title} · {value}<input type="range" value={value} min={min} max={max} onChange={e => set(+e.target.value)} /></label>;
  return <div className="studio">
    <header><a href="./">← Moksha UI</a><strong>Component studio</strong><a href="./storybook/">Storybook ↗</a></header>
    <main>
      <aside><label>Components · {matching.length}<input type="search" value={query} placeholder="Find a component" onChange={e => setQuery(e.target.value)} /></label>
        <div className="catalog">{matching.map(c => <button key={c.name} aria-pressed={c === item} onClick={() => select(c)}>{c.name}</button>)}</div>
      </aside>
      <section>
        <h1>{item.name}</h1><p>{item.description || 'Available for React and React Native.'}</p>
        <div className="tools">
          <select aria-label="Color mode" value={scheme} onChange={e => setScheme(e.target.value as typeof scheme)}>
            <option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option>
          </select>
          <select aria-label="Region" value={region} onChange={e => { setRegion(+e.target.value); setRtl(+e.target.value === 3); }}>
            {regions.map((r, i) => <option key={r.locale} value={i}>{r.locale} · {r.currency}</option>)}
          </select>
          <button aria-pressed={rtl} onClick={() => setRtl(!rtl)}>RTL</button>
          <button aria-pressed={mobile} onClick={() => setMobile(!mobile)}>Mobile web</button>
        </div>
        <div className="canvas">
          <UI.MokshaProvider {...selected} theme={theme} direction={rtl ? 'rtl' : 'ltr'} colorScheme={scheme}>
            <div className="sample" style={{ maxWidth: mobile ? 340 : 560 }}>
              {props ? <Boundary key={item.name + draft + selected.locale}><Example item={item} props={props} /></Boundary>
                : <p role="alert">Use valid JSON and include all required props.</p>}
            </div>
          </UI.MokshaProvider>
        </div>
        <div className="stats">Added gzip size · Web {sizes(bytes.addedWeb)} · Native {sizes(bytes.addedNative)}</div>
        <div className="tools"><strong>Live props</strong><button onClick={() => setDraft(pretty(item.defaults))}>Reset</button><Copy label="Copy TSX" value={code} /></div>
        <textarea aria-label="Edit props as JSON" spellCheck={false} rows={8} value={draft} onChange={e => setDraft(e.target.value)} />
        <details><summary>Source and installation</summary><pre>npm install @moksha-ui/core @moksha-ui/tokens</pre><pre>{code}</pre>
          <p>New exports require a build of this branch until the next manual release.</p></details>
        <details open><summary>Props · {item.props.length}</summary>
          {item.props.map(p => <div className="prop" key={p.name}><b>{p.name}{p.required ? ' *' : ''}</b> <small>{p.type}</small><br />{p.description}</div>)}
        </details>
        <details><summary>Accessibility and platforms</summary>
          {item.accessibility.map(rule => <p key={rule}>{rule}</p>)}<p>Web · {item.platforms.web}</p><p>Native · {item.platforms.native}</p>
          <p>The preview uses the browser. Run the native demo for device gestures and screen readers.</p>
          {item.props.filter(p => /native|web/i.test(p.description)).map(p => <p key={p.name}>{p.name} · {p.description}</p>)}</details>
      </section>
      <aside><strong>Theme settings</strong>
        <label>Brand · {brand}<input type="color" value={brand} onChange={e => setBrand(e.target.value)} /></label>
        <label>Web font<select value={font} onChange={e => setFont(e.target.value)}>{['system-ui','Georgia','monospace','Arial'].map(f => <option key={f}>{f}</option>)}</select></label>
        {range('Font size', size, setSize, 12, 22)}{range('Spacing', gap, setGap, 4, 24)}{range('Control height', height, setHeight, 36, 64)}
        {range('Radius', radius, setRadius, 0, 32)}{range('Motion in ms', motion, setMotion, 0, 500)}
        <label><input type="checkbox" checked={flat} onChange={e => setFlat(e.target.checked)} /> Flat surfaces</label>
        <strong>Button contrast</strong>
        {Object.entries(theme.themes).map(([name, { colors }]) => {
          const ratio = contrastRatio(colors.primary, colors.textOnPrimary);
          return <div key={name}>{name} · {ratio.toFixed(2)}∶1 {ratio >= 4.5 ? 'AA' : 'Below AA'}</div>;
        })}
        <label>Export<select value={format} onChange={e => setFormat(e.target.value)}>
          {['TypeScript','JSON','CSS','Tailwind','React Native','Figma tokens'].map(f => <option key={f}>{f}</option>)}
        </select></label>
        <Copy value={exported} label="Copy theme" />
        <a download={'moksha.' + ({ CSS: 'css', TypeScript: 'ts', JSON: 'json', 'Figma tokens': 'tokens.json' }[format] ?? 'js')}
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(exported)}>Download ↓</a>
        <details><summary>View tokens</summary><pre>{exported}</pre></details>
      </aside>
    </main>
  </div>;
}
