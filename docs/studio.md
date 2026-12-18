# Studio and app templates

From the monorepo root, run the following commands with Node 22 or newer and zip installed.

```sh
npm ci
npm run build
npm run build:site
npm run studio:link
```

Open the local URL printed in the terminal. Choose an app in Templates. Change brand, corner radius, spacing, motion, typography, control height, color scheme or region. The presets reset the theme controls without resetting the region. Mobile web constrains the browser preview. To see the same app rendered by React Native, run `npm run native` in a second terminal, open the Expo demo and enable Expo sync in the local template page.

The local preview server accepts same-origin requests on loopback only. It writes the selected template and validated design settings to an ignored JSON module. Metro refreshes the dev app. Input values, prompts and app state stay on each device. Web fonts are web-only. Native uses its own text renderer. Stop sync to return to the original demo. If the server was killed, remove `apps/native-demo/studio.generated.json` and run `node scripts/prepare-studio.mjs` before restarting Expo. The hosted website cannot control a local device.

## Copy an application

These are self-contained UI flows with local state. Wrap the exported component with `MokshaProvider`. For an unreleased build, follow the local package instructions in [the developer guide](global.md). Studio offers a JSX download for each app. From a project with the matching core package installed, use the CLI.

| Command | Demo |
| --- | --- |
| `npx moksha-ui add banking` | Balance, card, contact search, amount bounds, review, simulated transfer and receipt |
| `npx moksha-ui add authentication` | Demo email, retryable code challenge, profile and sign-out |
| `npx moksha-ui add analytics-dashboard` | Period comparison, channel filter, numeric sorting and breakdown |
| `npx moksha-ui add store-checkout` | Quantity, shipping, address, review, order receipt and restart |

Use sample values only. The templates never contact a bank, email provider or payment processor. Connect server-side identity, authorization, accounting and checkout before accepting real data or payments.

## Measure imports

Bundles shows measured sizes in KiB for direct, root and applicable group imports. Each measurement bundles one named export with ThemeProvider and createTheme, minifies it using esbuild, then gzips the output. React and React Native are external. The native column uses React Native export conditions. It does not predict final Metro bytecode. The ranking defaults to the difference from the theme-only build. Avoid adding these numbers together because dependencies overlap.

## Figma

Download the kit from the Figma kit tab and follow [the development plugin guide](../tools/figma/README.md). Copy the current theme's Figma tokens and sync them into the file. The plugin binds 12 component masters across two schemes to local variables. Reimport after theme changes. No account credentials or network calls are used.

## AI guide

Select a component and adjust its example props before opening the AI guide. Choose React Native, Next.js, Vite or a shared brief. Copy the prompt or integration example. Generated files include `prompts.json`, `llms.txt` and `llms-full.txt`. No AI service is called by the editor.

## Advanced components

Use the root import or a narrow path such as `@moksha-ui/core/DataTable`. The Studio contains runnable source for each component.

- DataTable takes columns keyed to string or numeric fields and rows with unique string IDs. Use numeric sorting for raw numbers. Enable pagination for large datasets.
- Combobox takes options with unique values and searchable labels or keywords. CommandPalette uses the same matching inside a controlled dialog. Bind your own launcher and shortcuts to avoid global key conflicts.
- DateRangePicker works with inclusive ISO calendar dates. Selecting a start later than the previous end clears that end. Provide both labels, bounds and localized copy.
- VirtualizedList expects unique IDs and known row heights. The browser mounts the visible window plus three rows on either side. Native uses FlatList. Avoid nesting it in a same-direction ScrollView.

## Larger datasets and headless APIs

Import `useCombobox`, `useAsyncOptions`, `useDataTable`, `useDateRange` and `useBreakpoint` from `@moksha-ui/core/hooks`. These hooks expose shared behavior for custom renderers. Supply the same labels and data as the built-in components. Custom renderers own focus handling, semantic roles and announcements.

```tsx
'use client';
import { Combobox } from '@moksha-ui/core/Combobox';
import { useAsyncOptions, useBreakpoint } from '@moksha-ui/core/hooks';
import type { OptionLoader } from '@moksha-ui/core';

const loadCities: OptionLoader = async (query, signal) => {
  const response = await fetch('/api/cities?q=' + encodeURIComponent(query), { signal });
  if (!response.ok) throw new Error('Search unavailable');
  return response.json();
};

export function Cities() {
  const search = useAsyncOptions(loadCities, 250);
  const screen = useBreakpoint();
  return <Combobox label="City" {...search} maxResults={screen === 'small' ? 10 : 30} />;
}
```

Supply your own endpoint returning an array of unique `{label, value}` options. Use an absolute URL on native. Keep the loader reference stable. The hook debounces searches and aborts on changes, close and unmount. Results are already filtered by the server. Use `maxResults` to cap rendered suggestions. Screen widths below 600 use small, widths from 600 use medium and widths from 1024 use large. Web SSR starts small unless a server breakpoint is supplied.

- **DataTable** accepts `pageSize` to sort locally before slicing. For server data pass `totalRows`, a one-based `page`, `pageSize`, `onPageChange`, `sort={{ key, desc }}` and `onSort`. Send one pre-sorted page as `rows`. Changing sort requests page 1. Keep the count stable while loading and discard stale responses in the application. Use plain decimal strings for precise numeric ordering.
- **VirtualizedList** supports fixed `rowHeight` or a stable `getRowHeight(item, index)` returning positive heights including borders. Supply immutable items. Heights must be known in advance. Fixed rows avoid allocating an index. Variable rows build a prefix sum when data changes and use binary search on web.
- **Inspector** checks the rendered browser example on demand. Rerun after interaction. The color table uses selected semantic token pairs. Its ratios do not cover transparency, layered backgrounds or every rendered state.
- **Bundles** shows the modules retained by each direct import and the shared theme. Per-module contributions are minified bytes before gzip. The aggregate sizes are gzipped.
