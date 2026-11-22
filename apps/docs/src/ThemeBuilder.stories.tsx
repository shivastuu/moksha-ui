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
import { Prism } from './Prism';
import { MAX_ROTATION, PURPLE_END, redShare, spectralColor, spectrumPosition, wavelengthAt } from './prismOptics';

/** The whole colour wheel: the spectrum, then the purple line back to red. */
const wheelGradient = `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => spectralColor((i / 12) * PURPLE_END)).join(', ')})`;
const rangeStyles = `
  .prism-range { appearance: none; height: 10px; border-radius: 999px; cursor: pointer; margin: 0; }
  .prism-range::-webkit-slider-thumb { appearance: none; width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 2px solid rgba(0,0,0,.35); box-shadow: 0 1px 6px rgba(0,0,0,.4); }
  .prism-range::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: #fff; border: 2px solid rgba(0,0,0,.35); }
  .prism-range:focus-visible { outline: 2px solid var(--ds-color-focus-ring, #3355ff); outline-offset: 4px; }
  .prism-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

const exampleBrandColors = [palette.brand[600], '#0E9F7A', '#18181B', '#FF6B2C', '#E11D48', '#FACC15'];

/** What the prism shows for a colour, in words, for screen readers. */
function describe(position: number | null, color: string) {
  if (position === null) return `${color}: white light, no single hue`;
  if (position > 1) {
    const red = Math.round(redShare(position) * 100);
    return `${color}: ${red}% red and ${100 - red}% violet light`;
  }
  return `${color}: ${Math.round(wavelengthAt(position))} nanometre light`;
}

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
  // Keep the exact spot picked on the prism; a typed or preset colour is placed by its hue instead.
  const [picked, setPicked] = useState<{ t: number; color: string } | null>(null);
  const [angle, setAngle] = useState(0);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const valid = /^#[0-9a-f]{6}$/i.test(brandColor);
  const position = picked?.color === brandColor ? picked.t : valid ? spectrumPosition(brandColor) : null;
  const pick = (t: number) => {
    const color = spectralColor(t);
    setPicked({ t, color });
    setBrandColor(color);
  };
  const theme = useMemo(() => (valid ? createTheme({ brandColor }) : createTheme()), [brandColor, valid]);
  const scale = useMemo(() => (valid ? generateScale(brandColor) : null), [brandColor, valid]);
  const code = `createTheme({ brandColor: '${valid ? brandColor : palette.brand[600]}' })`;

  // Share the brand with every story, and tell screen readers, once the colour settles.
  useEffect(() => {
    if (!valid) return;
    const id = setTimeout(() => {
      onShare(brandColor);
      setAnnouncement(describe(position, brandColor));
    }, 300);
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

  const label = { fontSize: 12, color: 'var(--ds-color-text-muted)', display: 'grid', gap: 8 } as const;

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 980 }}>
      <style>{rangeStyles}</style>
      <div>
        <h2 style={{ margin: '0 0 6px' }}>Theme builder</h2>
        <p style={{ margin: 0, color: 'var(--ds-color-text-muted)' }}>
          A torch splits into a spectrum through the prism. Pick your brand colour from the light or the card, tip the glass to
          move it, or type one. <code>createTheme({`{ brandColor }`})</code> generates the scale and every light and dark
          token at WCAG AA contrast, and every story in this Storybook picks it up.
        </p>
      </div>

      <Prism value={position} tint={valid ? brandColor : '#FFFFFF'} angle={angle} onChange={pick} onAngleChange={setAngle} />

      <div style={{ display: 'flex', gap: 24, alignItems: 'end', flexWrap: 'wrap' }}>
        <label style={{ ...label, flex: '1 1 260px', maxWidth: 420 }}>
          Colour wheel: spectrum, then pinks
          <input
            type="range"
            className="prism-range"
            min={0}
            max={Math.round(PURPLE_END * 1000)}
            value={Math.round((position ?? 0) * 1000)}
            aria-valuetext={describe(position, brandColor)}
            onChange={(event) => pick(Number(event.target.value) / 1000)}
            style={{ background: wheelGradient }}
          />
        </label>
        <label style={{ ...label, flex: '0 1 180px' }}>
          Tip the prism · {((angle * 180) / Math.PI).toFixed(1)}°
          <input
            type="range"
            className="prism-range"
            min={-100}
            max={100}
            value={Math.round((angle / MAX_ROTATION) * 100)}
            aria-valuetext={`${((angle * 180) / Math.PI).toFixed(1)} degrees`}
            onChange={(event) => setAngle((Number(event.target.value) / 100) * MAX_ROTATION)}
            style={{ background: 'var(--ds-color-border)' }}
          />
        </label>
      </div>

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
      <p aria-live="polite" className="prism-visually-hidden">
        {announcement}
      </p>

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
