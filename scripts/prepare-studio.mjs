import { existsSync, writeFileSync } from 'node:fs';
const state = 'apps/native-demo/studio.generated.json';
if (!existsSync(state)) writeFileSync(state, '{}\n');
