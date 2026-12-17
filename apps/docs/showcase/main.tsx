import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AmountField, BankCard, Button, Receipt, SlideToConfirm, ThemeProvider,
  createTheme, formatMoney, isValidAmount,
} from '@moksha-ui/core';
import './site.css';

const locales = [
  ['United States', 'en-US', 'USD'], ['India', 'en-IN', 'INR'], ['Germany', 'de-DE', 'EUR'],
  ['Japan', 'ja-JP', 'JPY'], ['Brazil', 'pt-BR', 'BRL'], ['France', 'fr-FR', 'EUR'],
  ['Egypt', 'ar-EG', 'EGP'], ['Kuwait', 'ar-KW', 'KWD'], ['United Kingdom', 'en-GB', 'GBP'],
] as const;
const swatches = ['#5046e5', '#007965', '#bb3460', '#1957bc'];
const repo = 'https://github.com/shivastuu/moksha-ui';
const docs = './storybook/';

function Transfer({ locale, currencyCode }: { locale: string; currencyCode: string }) {
  const [raw, setRaw] = useState('1250');
  const [stage, setStage] = useState<'edit' | 'review' | 'paid' | 'failed'>('edit');
  const [decline, setDecline] = useState(false);
  const [busy, setBusy] = useState(false);
  const money = { locale, currencyCode };
  const valid = isValidAmount(raw, 3) && Number(raw) > 0 && Number(raw) <= 999999;
  async function confirm() {
    setBusy(true);
    await new Promise(resolve => setTimeout(resolve, 750));
    setBusy(false);
    setStage(decline ? 'failed' : 'paid');
    setDecline(false);
  }
  if (stage === 'paid' || stage === 'failed') {
    const ok = stage === 'paid';
    return <div role="status">
      <Receipt {...money} amount={Number(raw)} status={ok ? 'success' : 'failed'}
        title={ok ? 'Sent to Alex Morgan' : 'Transfer declined'} subtitle="Simulation only"
        details={[{ label: 'From', value: 'Moksha •• 4821' }, { label: 'Currency', value: currencyCode }]}
        actions={<Button fullWidth onPress={() => setStage(ok ? 'edit' : 'review')}>{ok ? 'Start again' : 'Try again'}</Button>} />
    </div>;
  }
  return <>
    <BankCard holder="Taylor Chen" last4="4821" expiry="08/30" />
    <div className="recipient"><b>AM</b><div><small>Sending to</small>Alex Morgan</div></div>
    {stage === 'edit' ? <>
      <AmountField {...money} label="Amount" value={raw} onChangeText={setRaw}
        error={raw && !valid ? 'Enter an amount above 0 and below 1,000,000' : undefined} />
      <Button fullWidth disabled={!valid} onPress={() => setStage('review')}>Review transfer</Button>
    </> : <>
      <strong className="summary" role="status">{formatMoney(Number(raw), money)}</strong>
      <label className="decline"><input type="checkbox" checked={decline} disabled={busy}
        onChange={event => setDecline(event.target.checked)} /> Simulate a decline</label>
      <SlideToConfirm label="Slide to send" pendingLabel="Sending" onConfirm={confirm} />
      <Button variant="ghost" disabled={busy} onPress={() => setStage('edit')}>Edit amount</Button>
    </>}
  </>;
}

function App() {
  const [choice, setChoice] = useState(0);
  const [, locale, currencyCode] = locales[choice]!;
  const [dark, setDark] = useState(false);
  const [brand, setBrand] = useState(swatches[0]!);
  const [copied, setCopied] = useState(false);
  const theme = useMemo(() => createTheme({ brandColor: brand }), [brand]);
  const example = [
    "'use client';",
    "import { ThemeProvider, createTheme } from '@moksha-ui/core/theme';",
    "import { AmountField } from '@moksha-ui/core/AmountField';",
    '',
    "const theme = createTheme({ brandColor: '" + brand + "' });",
    '',
    'export function Payment() {',
    '  return (',
    '    <ThemeProvider theme={theme} colorScheme="' + (dark ? 'dark' : 'light') + '">',
    '      <AmountField label="Amount" locale="' + locale + '" currencyCode="' + currencyCode + '" />',
    '    </ThemeProvider>',
    '  );',
    '}',
  ].join('\n');
  async function copy() {
    try {
      await navigator.clipboard.writeText(example);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('pre')!);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }
  }
  return <ThemeProvider colorScheme={dark ? 'dark' : 'light'} theme={theme}>
    <div className="page">
      <header>
        <div className="wordmark"><svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M1 28V4h6l9 12 9-12h6v24h-7V15l-8 11-8-11v13Z" /></svg>Moksha UI</div>
        <nav><a href={docs}>Storybook</a><a href="?studio=Button">Studio</a><a href={repo}>GitHub</a>
          <button className="mode" aria-label="Dark mode" aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button>
        </nav>
      </header>
      <main>
        <div className="hero">
          <section>
            <div className="eyebrow"><i /> REACT + REACT NATIVE</div>
            <h1>Financial UI<br /><em>for every screen.</em></h1>
            <p>Build financial products for web, iOS and Android with shared themes and components that render natively on each platform.</p>
            <div className="links"><a className="cta" href="#start">Get started ↓</a><a href="?studio=Button">Explore components →</a></div>
            <div className="preferences">
              <label>Region and currency
                <select value={choice} onChange={event => setChoice(Number(event.target.value))}>
                  {locales.map(([region, , code], i) => <option key={region} value={i}>{region} · {code}</option>)}
                </select>
              </label>
              <div>Brand color<div className="colors">{swatches.map(color => <button key={color} aria-label={'Use ' + color} aria-pressed={brand === color}
                style={{ background: color }} onClick={() => setBrand(color)} />)}</div></div>
            </div>
          </section>
          <div className="stage">
            <div className="wallet"><Transfer key={locale} locale={locale} currencyCode={currencyCode} /></div>
            <small>Interactive demo · No real funds</small>
          </div>
        </div>
        <section id="start">
          <div><div className="eyebrow">QUICK START</div><h2>Try this theme</h2>
            <p>Install the library in a React 19 project. The example updates as you change the preview.</p>
            <code>npm i @moksha-ui/core</code>
            <p className="release">This preview uses the repository build. The new import paths and locale options require the next npm release.</p>
            <p><a href={repo + '#quick-start'}>Setup guide</a></p>
          </div>
          <div className="snippet"><button onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button><pre>{example}</pre></div>
        </section>
      </main>
      <footer>Moksha UI · MIT license <a href={repo + '/issues'}>Report an issue</a></footer>
    </div>
  </ThemeProvider>;
}
const root = createRoot(document.getElementById('root')!);
const params = new URLSearchParams(location.search);
if (params.has('studio')) {
  import('./Studio').then(({ Studio }) => root.render(<Studio initial={params.get('studio')!} />));
} else root.render(<App />);
