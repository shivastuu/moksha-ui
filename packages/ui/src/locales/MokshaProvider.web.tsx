'use client';

import { useSyncExternalStore } from 'react';
import { ThemeProvider } from '../theme/ThemeProvider.web';
import { RegionContext, useSettings, type MokshaProviderProps } from './context';

const media = () => window.matchMedia?.('(prefers-color-scheme: dark)');
function subscribe(change: () => void) {
  const query = media();
  query?.addEventListener('change', change);
  return () => query?.removeEventListener('change', change);
}
const isDark = () => media()?.matches ?? false;
const light = () => false;
const noop = () => light;

export function MokshaProvider(props: MokshaProviderProps) {
  const settings = useSettings(props);
  const system = props.colorScheme === 'system';
  const dark = useSyncExternalStore(system ? subscribe : noop, system ? isDark : light, light);
  return (
    <RegionContext.Provider value={settings}>
      <ThemeProvider theme={props.theme} colorScheme={props.colorScheme === 'system' ? dark ? 'dark' : 'light' : props.colorScheme}>
        <div lang={settings.locale} dir={settings.direction} style={{ display: 'contents' }}>{props.children}</div>
      </ThemeProvider>
    </RegionContext.Provider>
  );
}
