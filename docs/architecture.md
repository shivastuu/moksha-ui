# Platform and packaging decisions

## One theme, separate renderers

Use a single `@moksha-ui/tokens` definition. The default export condition targets web and `react-native` selects native implementations. Direct imports minimize what Metro has to traverse. ESM-aware web builds can remove unused root exports. The build generates group modules from the export map. `/forms`, `/charts`, `/blocks`, `/icons` and `/hooks` share the same React contexts. Icon components are low-level primitives. Native CheckIcon and CopyIcon inherit the theme text color. CopyIcon accepts a native background override for the overlapping sheets.

Keep `/international` isolated. It imports IBAN specifications and full phone metadata. The packages are installed alongside core but ordinary components never import them. The three language packs are independently addressable. The default English messages support incremental adoption.

## Runtime boundaries

`ThemeProvider` remains a lightweight choice. `MokshaProvider` wraps it with a regional context, a direction boundary and a system preference subscription. System mode starts light during web SSR, then reads the device preference after hydration. Use an explicit scheme for a server-selected first paint. Render interactive examples inside a Next.js client boundary. The native provider adds a growing View so the direction applies to descendants without mutating global RTL settings.

## Verification and budgets

The registry measures each minified ESM component together with ThemeProvider and createTheme, excluding React and React Native. Added bytes subtract the gzipped provider-only baseline. Gzip is non-additive, so these numbers are comparisons for this build configuration. Web CSS emitted at render time is measured separately by the SSR test. Simple components have a 3 KiB incremental cap. Larger composed controls have individual caps in `scripts/check-catalog.mjs`. A separate check covers total Button size. CI also inspects both Expo production maps and resolves exports using Metro without Expo aliases.

Timing benchmarks and a Lighthouse target of 95 are diagnostics. Per-component gzip limits, compiler checks and browser regressions fail verification. The browser suite covers nine components in two color schemes with axe and pixel comparisons. It also checks layout across the catalog at 320, 360, 720 and 1320 pixels, including RTL, field alignment and calendar geometry. Native renderer tests and Metro exports do not cover VoiceOver, TalkBack or physical device behavior.

## Roadmap

- Expand message coverage to more overlays, timer announcements and transaction status sentences. Invite native speakers to review copy.
- Add device runs for TalkBack and VoiceOver alongside the existing Maestro scenario.
- Broaden snapshot coverage and collect representative app performance measurements before tightening limits.
- Split independent packages only when adoption or versioning requires it. Keep manual release review and review public hosting separately.
