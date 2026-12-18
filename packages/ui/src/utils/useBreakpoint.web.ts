'use client';

import { useSyncExternalStore } from 'react';
import { breakpoint, type Breakpoint } from './breakpoint';

function subscribe(update: () => void) {
  window.addEventListener('resize', update);
  return () => window.removeEventListener('resize', update);
}
const current = () => breakpoint(window.innerWidth);
export function useBreakpoint(server: Breakpoint = 'small'): Breakpoint {
  return useSyncExternalStore(subscribe, current, () => server);
}
