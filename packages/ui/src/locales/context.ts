'use client';

import { createContext, useContext, useMemo } from 'react';
import type { ThemeProviderProps } from '../theme/theme';
import { baseMessages as en } from './base';
import type { Messages } from './en';

export interface Region {
  locale?: string;
  currency?: string;
  countryCode?: string;
  timeZone?: string;
  direction: 'ltr' | 'rtl';
  messages: Messages;
}

export interface MokshaProviderProps extends Omit<ThemeProviderProps, 'colorScheme'>, Partial<Omit<Region, 'messages'>> {
  colorScheme?: ThemeProviderProps['colorScheme'] | 'system';
  messages?: Partial<Messages>;
}

export const RegionContext = createContext<Region>({ direction: 'ltr', messages: en });
export const useRegion = () => useContext(RegionContext);

export function useSettings({ locale, currency, countryCode, timeZone, direction, messages }: MokshaProviderProps) {
  const parent = useRegion();
  return useMemo(() => ({
    locale: locale ?? parent.locale,
    currency: currency ?? parent.currency,
    countryCode: countryCode ?? parent.countryCode,
    timeZone: timeZone ?? parent.timeZone,
    direction: direction ?? (locale ? (/^(ar|fa|he|ur|ps|dv|yi)(-|$)/i.test(locale) ? 'rtl' : 'ltr') : parent.direction),
    messages: { ...parent.messages, ...messages },
  }), [parent, locale, currency, countryCode, timeZone, direction, messages]);
}
