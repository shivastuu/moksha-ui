import type { Preview } from '@storybook/react-vite';
import { ThemeProvider, createTheme, type ColorScheme, type ThemeDefinition } from '@moksha-ui/core';

/** Brand colour shared by the Theme builder (a hex without '#', so it survives in the URL), or 'default'. */
const themes = new Map<string, ThemeDefinition>();
function brandTheme(brand: unknown) {
  if (typeof brand !== 'string' || !/^[0-9a-f]{6}$/i.test(brand)) return undefined;
  if (!themes.has(brand)) themes.set(brand, createTheme({ brandColor: `#${brand}` }));
  return themes.get(brand);
}

const preview: Preview = {
  globalTypes: {
    scheme: {
      description: 'Color scheme',
      toolbar: { title: 'Scheme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
    brand: {
      description: 'Brand colour, picked in Foundations → Theme builder',
      toolbar: { title: 'Brand', icon: 'paintbrush', items: [{ value: 'default', title: 'Reset to the default brand' }] },
    },
  },
  initialGlobals: { scheme: 'light', brand: 'default' },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story, { globals }) => (
      <ThemeProvider theme={brandTheme(globals.brand)} colorScheme={globals.scheme as ColorScheme}>
        <div
          style={{
            minHeight: '100vh',
            padding: 'clamp(12px, 3vw, 32px)',
            boxSizing: 'border-box',
            background: 'var(--ds-color-background)',
            color: 'var(--ds-color-text)',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};

export default preview;
