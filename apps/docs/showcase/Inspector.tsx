import React, { useState } from 'react';
import { contrastRatio, type ThemeDefinition } from '@moksha-ui/core/theme';

const pairs = [
  ['text', 'background'], ['textMuted', 'surface'], ['textOnPrimary', 'primary'],
  ['textOnPrimary', 'primaryPressed'], ['textInverse', 'surfaceInverse'],
] as const;

export function Inspector({ theme }: { theme: ThemeDefinition }) {
  const [findings, report] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function inspect() {
    const sample = document.querySelector<HTMLElement>('.canvas .sample');
    if (!sample) return;
    setBusy(true);
    setStatus('Checking the current preview…');
    report([]);
    try {
      const { default: axe } = await import('axe-core');
      const result = await axe.run(sample, {
        runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] },
      });
      setStatus('Last scan · ' + result.violations.length + ' rule violation' + (result.violations.length === 1 ? '' : 's') +
        ', ' + result.incomplete.length + (result.incomplete.length === 1 ? ' rule' : ' rules') + ' to review manually');
      report([...result.violations, ...result.incomplete].map(rule =>
        rule.help + ' — ' + rule.nodes.map(node => node.target.join(' ')).join(', ')));
    } catch {
      setStatus('Scan unavailable. Check the preview and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <details>
    <summary>Theme and accessibility inspector</summary>
    <p>Scan the current web preview. Recheck after interacting. Verify keyboard and screen reader behavior separately.</p>
    <div className="tools"><button disabled={busy} onClick={inspect}>Check accessibility</button></div>
    <div role="status">{status}</div>
    {findings.length > 0 && <ul>{findings.map((finding, i) => <li key={i}>{finding}</li>)}</ul>}
    <p>Theme tokens · normal text contrast on opaque backgrounds</p>
    <div className="palette">{Object.entries(theme.themes).map(([scheme, { colors }]) =>
      <div key={scheme} style={{ background: colors.background, color: colors.text }}>
        <strong>{scheme}</strong>
        {pairs.map(([ink, bg]) => {
          const ratio = contrastRatio(colors[ink], colors[bg]);
          return <div key={bg}>
            <span style={{ background: colors[bg], color: colors[ink], minHeight: 44, borderRadius: 8 }}>
              Aa · {ratio.toFixed(2)}∶1 {ratio >= 4.5 ? 'AA' : 'Below AA'}
            </span>
            <div style={{ textTransform: 'none', fontSize: 13 }}>
              {ink} · {colors[ink]}<br />{bg} · {colors[bg]}
            </div>
          </div>;
        })}
      </div>)}</div>
  </details>;
}
