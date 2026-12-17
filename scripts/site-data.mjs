import { cpSync } from 'node:fs';
cpSync('packages/ui/lib/registry', 'apps/docs/dist', { recursive: true });
