import { readFileSync } from 'node:fs';
const report = JSON.parse(readFileSync('lighthouse.json'));
if (report.runtimeError) throw new Error(report.runtimeError.message);
for (const [key, result] of Object.entries(report.categories)) {
  if (result.score == null) throw new Error('No score for ' + key);
  const score = Math.round(result.score * 100);
  console.log(key, score);
  // A noisy, simulated mobile run is a warning. Deterministic byte budgets block regressions.
  if (score < 95) console.log('::warning::Lighthouse ' + key + ' is below the 95 target');
}
