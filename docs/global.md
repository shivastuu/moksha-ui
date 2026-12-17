# Regional settings and developer tools

These APIs are available in the repository build. Run `npm ci` and `npm run build` from the root. To use the build in a separate app, run `npm pack -w @moksha-ui/tokens -w @moksha-ui/core` and install both generated archives together.

## One provider on web, iOS and Android

```tsx
'use client';
import { MokshaProvider, createTheme } from '@moksha-ui/core/theme';
import { ar } from '@moksha-ui/core/locales/ar';
import { AmountField } from '@moksha-ui/core/AmountField';
import { DatePicker } from '@moksha-ui/core/DatePicker';

const theme = createTheme({ brandColor: '#007965' });

export function PaymentDetails() {
  return (
    <MokshaProvider theme={theme} colorScheme="system" locale="ar-AE"
      messages={ar} direction="rtl" currency="AED" countryCode="+971" timeZone="Asia/Dubai">
      <AmountField label="المبلغ" />
      <DatePicker label="التاريخ" />
    </MokshaProvider>
  );
}
```

Use `useRegion()` to read settings. Locale controls number and date formatting. Choose currency and dialing code separately. Without overrides, fields retain the original INR and +91 defaults. Import `en`, `de` or `ar` from the matching `/locales/…` path for built-in form errors, calendar navigation, receipt status and confirmation messages. Pass partial messages to customize copy. Translate your own labels, transaction accessibility text and any other application copy. Some built-in labels outside these flows remain English.

Override `locale` and `currencyCode` on individual money components. DatePicker keeps YYYY-MM-DD values as calendar days. The time zone determines which day counts as today, and an explicit `today` wins. Set `weekStartsOn` explicitly for Sunday or Monday. Supply valid Intl locales, time zones and ISO currency codes supported by the host.

## Exact limits and optional validators

```ts
import { defineFields, validateForm } from '@moksha-ui/core/forms';
import { ibanField, phoneField, toE164 } from '@moksha-ui/core/international';

const fields = defineFields([
  { type: 'amount', name: 'amount', label: 'Total', required: true, currencyCode: 'EUR',
    min: '0.01', max: '9007199254740993.50' },
  { ...ibanField('account', 'IBAN', 'Check the IBAN'), required: true },
  { ...phoneField('phone', 'Phone', 'GB', 'Check the UK number'), required: true },
]);
const errors = validateForm(fields, {
  amount: '125.50', account: 'GB82WEST12345698765432', phone: '2079460018',
});
const phone = toE164('020 7946 0018', 'GB');
```

Use non-negative decimal strings for exact limits. Format and validate monetary strings before using `toMinorUnits`. Number-based display components are limited by JavaScript numeric precision. Use canonical national digits in phone fields. For pasted local formats with regional prefixes, convert using `toE164` first. `isValidIBAN` and `isValidBIC` check format. Verify ownership and authorize payments on your server. A rejected AutoForm submission shows a retry message. Use `onSubmitError` to report failures without exposing sensitive server details.

## CLI and migrations

From an application with the package installed, run these commands.

```sh
npx moksha-ui doctor
npx moksha-ui init
npx moksha-ui add button
npx moksha-ui add payment-flow
npx moksha-ui add dashboard
npx moksha-ui upgrade
```

The executable ships with core. During development use `node /path/to/moksha-ui/packages/ui/bin/cli.mjs` instead of npx. Init detects Expo, React Native, Next.js, Vite, TypeScript, common package managers and existing theme files. It writes a provider under `src/moksha` or `moksha` and leaves the app entry point alone. Connect a detected custom theme yourself. Add creates editable examples. Other recipes include `checkout`, `appointment`, `chat`, `tasks` and `login-mfa`. All are UI demonstrations with no external services.

Upgrade previews supported single-name imports. After reviewing a clean working tree, `upgrade --write` writes sibling backups and converts those imports to direct paths. Review the diff before committing. It skips aliases, multi-name imports and dependency versions.

## Studio and AI tooling

Run `npm run build:site` and `python -m http.server 8080 -d apps/docs/dist`. Open [Studio](http://localhost:8080/?studio=Button) and edit the JSON props, choose a preview width, theme and region, then copy the generated TSX. The mobile viewport renders web components. Use the native demo for device behavior. TypeScript, React Native and JSON exports contain the full theme. CSS, Tailwind and Figma Tokens Studio exports contain selected token groups. Tailwind uses light colors. Review transparent colors and imported font mappings in your target tool.

The same build publishes `components.json`, `registry.json`, `design-tokens.json`, `llms.txt` and `llms-full.txt` at the static site root. For a local MCP client use `node` as the command and the absolute path to `packages/ui/bin/mcp.mjs` as its only argument. Installed packages also expose `moksha-mcp`. It reads the built catalog over stdio. Available tools are `list_components`, `get_component_props`, `get_component_example`, `get_platform_support`, `get_accessibility_rules` and `generate_theme`. Component tools accept `name` and theme generation accepts a six-digit hex `brandColor`.
