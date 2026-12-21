'use client';

import { useEffect, useState } from 'react';
import type { ComboOption } from './Combobox.shared';

export type OptionLoader = (query: string, signal: AbortSignal) => Promise<readonly ComboOption[]>;

/** Pass a stable loader. Spread the result on a Combobox. No request runs while closed. */
export function useAsyncOptions(load: OptionLoader, delay = 200) {
  const [query, onQueryChange] = useState<string | null>(null);
  const [state, set] = useState<{ query: string; load: OptionLoader; options: readonly ComboOption[]; failed: boolean }>();
  useEffect(() => {
    if (query === null) {
      set(undefined);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const options = await load(query, controller.signal);
        if (!controller.signal.aborted) set({ query, load, options, failed: false });
      } catch {
        if (!controller.signal.aborted) set({ query, load, options: [], failed: true });
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, delay, load]);
  const current = state?.query === query && state.load === load ? state : undefined;
  return { options: current?.options ?? [], loading: query !== null && !current,
    loadFailed: current?.failed ?? false, onQueryChange, manualFilter: true };
}
