# Contributing to Moksha UI

Use Node 24 and npm. Run `npm ci`, `npm run build` and `npm run storybook`. The [architecture notes](docs/architecture.md) explain platform resolution. For bugs, include a minimal snippet with fictional data. Use the issue forms for proposals and cross-platform design discussions.

## Change a component

1. Put shared props and pure logic in the shared module. Keep DOM and native imports in their respective files. Use tokens for color, motion and typography.
2. Update both root entry files and run `node scripts/component-exports.mjs`. Add a usable default to `packages/ui/scripts/examples.mjs`. The catalog infers props from declarations during the build.
3. Rebuild and run `npm run typecheck`, `npm run typecheck:demo`, `npm run test:ci`, `npm run test:bundles` and `npm run test:catalog`. The Next.js fixture uses local package archives and installs its own dependencies.
4. For visual changes run `npm run build:site`. Install Playwright and Pillow with the versions in the verification workflow and use `python -m playwright install chromium`. Run `python scripts/check-site.py` and `python scripts/check-studio.py`. Review differences in `visual-results`. Regenerate intended changes with `UPDATE_VISUALS=1 python scripts/check-studio.py` and include the before and after images in review.
5. To check the device flow, install a standalone build of the native demo on a simulator or device. Run `maestro test -e APP_ID=your.installed.app.id .maestro/demo.yaml`. Use a clean demo with fake inputs.

## Good first contributions

- Add a Spanish message pack typed against `Messages` and exercise it in the studio.
- Add keyboard regression coverage for long translated labels in the sidebar.
- Add light and dark visual baselines for a stable component such as DetailRow.

Keep changes reviewable and note impacts on accessibility, translations and bundle sizes. Report sensitive issues [privately](SECURITY.md).
