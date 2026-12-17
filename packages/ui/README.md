# Moksha UI

**One design system for React and React Native.** The same component API and design tokens, with native rendering on each platform: a real `<button>` with CSS on the web, `Pressable` on iOS and Android.

![Moksha UI components in light and dark mode: a glass balance card, phone, amount and OTP fields, and pill buttons](https://raw.githubusercontent.com/shivastuu/moksha-ui/main/docs/images/hero.png)

- Your brand in one line: `createTheme({ brandColor })` builds light and dark tokens kept at WCAG AA contrast.
- Spring motion that feels the same on web and native, hairline edges, frosted glass.
- Fintech-ready inputs: phone, amount (Indian digit grouping), masked account number, OTP, and `AutoForm`.
- Accessible by default: labelled inputs, linked errors, focus rings, reduced motion and reduced transparency.

## Install

```sh
npm install @moksha-ui/core
```

Needs React 19. On native, React Native 0.87 or newer with the New Architecture: gradients use `backgroundImage`, which drops its `experimental_` prefix in 0.87, and shadows use `boxShadow`.

## Regional settings and starter tools

The repository build includes `MokshaProvider` for shared locale, currency, direction, time zone and system appearance. Load built-in message packs from `@moksha-ui/core/locales/en`, `/locales/de` or `/locales/ar`. Exact string limits are supported by `validateForm` in `@moksha-ui/core/forms`. Full phone and IBAN validators live in `@moksha-ui/core/international`.

After installing the build, use `npx moksha-ui doctor` to inspect a project and `npx moksha-ui add payment-flow` for an editable example. See the [guide](https://github.com/shivastuu/moksha-ui/blob/main/docs/global.md) for the studio, templates, CLI, MCP and migration instructions.

## Platform imports and shared themes

The root import still works. For a predictable dependency graph, import the components you use directly. These paths are available in the repository build and require the next package release.

```tsx
import { ThemeProvider, createTheme } from '@moksha-ui/core/theme';
import { AmountField } from '@moksha-ui/core/AmountField';
import { Button } from '@moksha-ui/core/Button';

const theme = createTheme({ brandColor: '#007965' });

export function Transfer() {
  return (
    <ThemeProvider theme={theme}>
      <AmountField label="Amount" locale="de-DE" currencyCode="EUR" />
      <Button>Review transfer</Button>
    </ThemeProvider>
  );
}
```

The `react-native` export condition selects native components. Standard web bundlers select the default DOM implementations. Both use the same tokens, theme definitions and context API. The web provider supplies variables and shared motion rules. Each rendered component supplies its own React 19 stylesheet, deduplicated by resource name. The optional prism stays in its separate web entry.

Use direct imports when Metro or another bundler retains unused barrel exports. A component may include dependencies such as icons, field shells, or shared helpers. Exact bundle sizes depend on the toolchain. Regenerate direct exports with `node scripts/component-exports.mjs` when adding public components.

## International financial inputs

- Pass a BCP 47 `locale` and ISO 4217 `currencyCode` to `AmountField`, `RollingAmount`, `TransactionRow` and `Receipt`. Defaults remain `en-IN` and `INR`. Setting a locale does not convert money. Currency precision comes from the runtime's `Intl.NumberFormat` unless you supply `decimals`.
- `AmountField` shows a prefix and localized digits. Store its raw value as a decimal string with a period. For example, entering `1.234,50` in German returns `"1234.50"`. Use `formatMoney(1234.5, { locale: 'de-DE', currencyCode: 'EUR' })` for read-only output with localized symbol placement.
- Use `toMinorUnits('1234.50', 2)` to get `123450n` without floating-point arithmetic. Pass the correct precision for the currency. Serialize a bigint as a string when sending JSON.
- Use `<PhoneField label="Mobile" countryCode="+55" nationalLength={11} groups={[2, 5, 4]} />`. The calling code is separate from the national digits. International parsing accepts a matching explicit prefix. For countries outside India, provide national length and custom validation for country-specific rules.
- Localize labels, hints, `invalidInputMessage`, `statusLabel`, and `hiddenLabel` in your app. The package does not include full translations, exchange rates or country numbering plans.

### Migration from 0.2.0

Malformed amounts, excess precision and mismatched or overlong phone numbers now remain visible for correction and emit an empty raw string. Use `onInvalidInputChange` to distinguish a rejected edit from a cleared field. AutoForm blocks invalid drafts even on optional fields. `parseAmount` now returns an empty string for malformed input. A trailing separator is an editing state and fails final validation. Validate again on the server and use an idempotent payment endpoint.

## Web

Load the Inter font, then wrap your app. There are no CSS files to import, and it works with server rendering and the Next.js App Router.

```tsx
import { Button, ThemeProvider } from '@moksha-ui/core';

export function App() {
  return (
    <ThemeProvider colorScheme="light">
      <Button onPress={() => alert('Paid')}>Pay now</Button>
    </ThemeProvider>
  );
}
```

## Prism color picker (web)

Pick a brand color from real light: a torch beam splits through a 3D glass prism, each wavelength bending by Snell's law. It has a color wheel and tilt slider for keyboards, and it renders on the server without WebGL. Install `three` to use it; apps that don't import it never load three.js.

```tsx
// npm i three
import { useState } from 'react';
import { ThemeProvider, createTheme } from '@moksha-ui/core';
import { PrismColorPicker } from '@moksha-ui/core/prism';

export function BrandPicker() {
  const [brand, setBrand] = useState('#0E9F7A');
  return (
    <ThemeProvider theme={createTheme({ brandColor: brand })}>
      <PrismColorPicker value={brand} onChange={setBrand} />
    </ThemeProvider>
  );
}
```

## React Native

Load the Inter weights with `expo-font`, then pass their names. `blurView` is optional and powers glass surfaces.

```tsx
import { BlurView } from 'expo-blur';
import { ThemeProvider, foundations } from '@moksha-ui/core';

<ThemeProvider colorScheme={scheme} fonts={foundations.typography.fontFamily.native} blurView={BlurView}>
  <App />
</ThemeProvider>;
```

## Docs

Every component, the theme builder and the design tokens are documented in the [GitHub repo](https://github.com/shivastuu/moksha-ui#readme).

MIT © Shivastu Shrivastava
