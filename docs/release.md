# Release candidate guide

The repository build is ahead of the last manual release. Keep the package version, Git tag, source commit, changelog and published documentation aligned when cutting a release. This branch does not publish packages or documentation automatically.

## Compatibility

| Target | Checks in this repository | Limit |
| --- | --- | --- |
| React 19 | TypeScript, Vite Studio, Next.js 16 production build from packed archives | Interactive examples need a client boundary |
| React Native | Declared peer range starts at 0.87, demo uses 0.88.1 | Bare Metro resolution and Expo exports for iOS and Android do not verify device behavior |
| Chromium | Four widths, calendar geometry, 18 theme snapshots, accessibility and interaction checks | Screenshot baselines apply to this browser only |
| Firefox and WebKit | Date field alignment, calendar, combobox, pagination and dialog focus | Check branded Safari and mobile browsers separately |
| Figma | Development plugin and simulated repeat import | Verify the plugin in Desktop with a local plugin ID |

## Try a candidate from a clean app

From the repository root use Node 22+ and npm. Build and pack both workspaces. Install both archives from their absolute paths in a separate app with React 19 installed. Install React Native in a native app.

```sh
npm ci
npm run build
npm pack -w @moksha-ui/tokens -w @moksha-ui/core
```

In the consumer project, run `npx --no-install moksha-ui doctor` and `npx --no-install moksha-ui init`. Wrap the app with the generated Provider. Try `npx --no-install moksha-ui add banking` and run the generated screen offline with demo data. Use `npx --no-install moksha-ui upgrade` to preview single named import migrations. Review a clean working tree before `upgrade --write`. It creates backups and skips complex imports.

## API review

Use `npm run test:api` after building. It compares web and native root export names and checks the generated list of typed paths, conditions, exported names and component prop signatures. It cannot detect every change inside a referenced type, a callback's behavior or a visual regression. For intentional changes, rebuild, run `npm run api:update` and review the diff in `scripts/public-api.txt` with the changelog. Avoid editing the generated file manually.

Treat the five advanced controls, the new headless hooks and the Figma development plugin as **beta** for this candidate. Keep existing imports working. Announce a replacement, migration example and removal version before removing a documented API. Promote a beta only after a clean consumer installation, keyboard and assistive technology review on the supported platforms, and feedback from an independent integration.

## Manual sign-off

1. Review the exact commit's verification run, package contents, public API diff, bundle budgets and upgrade notes.
2. Exercise a narrow viewport, 200% text size, both themes and RTL. Open the calendar from the lower edge. Check focus return after dismissing dialogs and navigating between dates.
3. On iOS and Android, check VoiceOver and TalkBack, large text, keyboard dismissal, list scrolling and offline recovery. Record device, OS version, pass or fail and reproduction steps. Avoid real payment data.
4. Try the Figma kit twice in one file. Confirm updated color bindings without duplicate masters.
5. Record time to first screen and friction in a clean external app. Collect feedback before a stable release. Resolve blockers before manually selecting package versions and publishing. Keep the prior compatible versions available for rollback.
