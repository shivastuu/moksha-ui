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

- DataTable takes columns keyed to string or numeric fields and rows with unique string IDs. Use numeric sorting for raw numbers. For large data sets, page the rows before passing them in.
- Combobox takes options with unique values and searchable labels or keywords. CommandPalette uses the same matching inside a controlled dialog. Bind your own launcher and shortcuts to avoid global key conflicts.
- DateRangePicker works with inclusive ISO calendar dates. Selecting a start later than the previous end clears that end. Provide both labels, bounds and localized copy.
- VirtualizedList expects unique IDs and fixed-height rows. The browser mounts the visible window plus three rows on either side. Native uses FlatList. Avoid nesting it in a same-direction ScrollView.
