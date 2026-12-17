#!/usr/bin/env bash
set -euo pipefail
export NEXT_TELEMETRY_DISABLED=1
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
cp -R scripts/next-app/. "$fixture/"
npm pack -w @moksha-ui/tokens -w @moksha-ui/core --pack-destination "$fixture" --silent
cd "$fixture"
npm install --no-audit --no-fund --ignore-scripts --prefer-offline ./*.tgz
./node_modules/.bin/next build --webpack
grep -q 'Review payment' .next/server/app/index.html
grep -q '£' .next/server/app/index.html
