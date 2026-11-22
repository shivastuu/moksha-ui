import { useEffect, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import {
  Button,
  Surface,
  ThemeProvider,
  contrastRatio,
  createTheme,
  generateScale,
  palette,
  readableTextOn,
  type ColorScheme,
  type ThemeDefinition,
} from '@moksha-ui/core';
import { PrismColorPicker } from '@moksha-ui/core/prism';

const exampleBrandColors = [palette.brand[600], '#0E9F7A', '#18181B', '#FF6B2C', '#E11D48', '#FACC15'];

function Preview({ theme, scheme }: { theme: ThemeDefinition; scheme: ColorScheme }) {
  const { colors } = theme.themes[scheme];
  return (
    <ThemeProvider theme={theme} colorScheme={scheme}>
      <div
        style={{
          background: 'var(--ds-color-background)',
          color: 'var(--ds-color-text)',
          padding: 20,
          borderRadius: 16,
          border: '1px solid var(--ds-color-border)',
          display: 'grid',
          gap: 16,
        }}
      >
        <strong style={{ textTransform: 'capitalize' }}>{scheme}</strong>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <Surface variant="raised" padding="lg">
          <div style={{ fontSize: 13, color: 'var(--ds-color-text-muted)' }}>Card balance</div>
          <div style={{ fontSize: 24, fontWeight: 600 }}>₹ 24,580.00</div>
        </Surface>
        <code style={{ fontSize: 12, color: 'var(--ds-color-text-muted)' }}>
          primary {colors.primary} · text on primary {contrastRatio(colors.textOnPrimary, colors.primary).toFixed(1)}:1 ·
          on background {contrastRatio(colors.primary, colors.background).toFixed(1)}:1
        </code>
      </div>
    </ThemeProvider>
  );
}

function ThemeBuilder({ initial, onShare }: { initial: string; onShare: (color: string) => void }) {
  const [brandColor, setBrandColor] = useState(initial);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const valid = /^#[0-9a-f]{6}$/i.test(brandColor);
  const theme = useMemo(() => (valid ? createTheme({ brandColor }) : createTheme()), [brandColor, valid]);
  const scale = useMemo(() => (valid ? generateScale(brandColor) : null), [brandColor, valid]);
  const code = `createTheme({ brandColor: '${valid ? brandColor : palette.brand[600]}' })`;

  // Share the brand with every story once the color settles.
  useEffect(() => {
    if (!valid) return;
    const id = setTimeout(() => onShare(brandColor), 300);
    return () => clearTimeout(id);
  }, [brandColor, valid]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied('idle'), 1800);
  };

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 980 }}>
      <div>
        <h2 style={{ margin: '0 0 6px' }}>Theme builder</h2>
        <p style={{ margin: 0, color: 'var(--ds-color-text-muted)' }}>
          A torch splits into a spectrum through the prism. Pick your brand color from the light or the card, tip the glass to
          move it, or type one. <code>createTheme({`{ brandColor }`})</code> generates the scale and every light and dark
          token at WCAG AA contrast, and every story in this Storybook picks it up. The picker ships as{' '}
          <code>PrismColorPicker</code> from <code>@moksha-ui/core/prism</code>.
        </p>
      </div>

      <PrismColorPicker value={brandColor} onChange={setBrandColor} />

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="color"
          aria-label="Brand color"
          value={valid ? brandColor : palette.slate[950]}
          onChange={(event) => setBrandColor(event.target.value.toUpperCase())}
          style={{ width: 44, height: 36, border: 'none', background: 'none', padding: 0 }}
        />
        <input
          aria-label="Brand color hex"
          value={brandColor}
          onChange={(event) => setBrandColor(event.target.value)}
          style={{ width: 110, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--ds-color-border)', font: 'inherit' }}
        />
        {exampleBrandColors.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={`Use ${preset}`}
            onClick={() => setBrandColor(preset)}
            style={{ width: 28, height: 28, borderRadius: 999, border: '2px solid var(--ds-color-border)', background: preset, cursor: 'pointer' }}
          />
        ))}
        <Button variant="secondary" onPress={copy}>
          {copied === 'done' ? 'Copied' : copied === 'failed' ? 'Copy blocked: select the code below' : 'Copy theme code'}
        </Button>
      </div>
      <code style={{ fontSize: 12, color: 'var(--ds-color-text-muted)', userSelect: 'all' }}>{code}</code>

      {scale && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', borderRadius: 12, overflow: 'hidden' }}>
          {Object.entries(scale).map(([step, hex]) => (
            <div key={step} style={{ background: hex, padding: '28px 6px 8px', fontSize: 11, color: readableTextOn(hex) }}>
              <div style={{ fontWeight: 600 }}>{step}</div>
              <div>{hex}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: 16 }}>
        <Preview theme={theme} scheme="light" />
        <Preview theme={theme} scheme="dark" />
      </div>
    </div>
  );
}

const meta = { title: 'Foundations/Theme builder' } satisfies Meta;

export default meta;

export const Builder: StoryObj = {
  name: 'Theme builder',
  render: function Render() {
    const [globals, updateGlobals] = useGlobals();
    const shared = typeof globals.brand === 'string' && /^[0-9a-f]{6}$/i.test(globals.brand) ? `#${globals.brand.toUpperCase()}` : null;
    return (
      <ThemeBuilder
        initial={shared ?? '#0E7C66'}
        onShare={(color) => {
          if (color.slice(1) !== globals.brand) updateGlobals({ brand: color.slice(1).toUpperCase() });
        }}
      />
    );
  },
};
