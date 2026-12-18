'use client';

import { useState } from 'react';
import { useControllableState } from '../utils/useControllableState';
import { useRegion } from '../locales/context';

export interface ComboOption { value: string; label: string; disabled?: boolean; keywords?: string }
export interface ComboboxProps {
  label: string;
  options: readonly ComboOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Receives null when the popup closes. */
  onQueryChange?: (query: string | null) => void;
  /** Use the supplied matches without filtering on the client. */
  manualFilter?: boolean;
  /** Limit rendered suggestions. */
  maxResults?: number;
  loading?: boolean;
  loadFailed?: boolean;
  placeholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  testID?: string;
}

export function useChoices(props: ComboboxProps) {
  const [value, set] = useControllableState(props.value, props.defaultValue ?? '', props.onValueChange);
  const { locale, messages } = useRegion();
  const [draft, edit] = useState<string | null>(props.autoFocus ? '' : null);
  const [cursor, move] = useState('');
  const open = draft !== null && !props.disabled;
  const [last, remember] = useState<ComboOption>();
  const term = !props.manualFilter && draft?.trim().toLocaleLowerCase(locale);
  const found: ComboOption[] = [];
  if (!props.loading && !props.loadFailed && open) {
    for (const opt of props.options) {
      if (found.length >= (props.maxResults ?? Infinity)) break;
      if (!term || (opt.label + ' ' + (opt.keywords ?? '')).toLocaleLowerCase(locale).includes(term)) found.push(opt);
    }
  }
  const status = props.loading ? (messages.loading ?? 'Loading') : props.loadFailed ? (messages.loadFailed ?? 'Could not load results') : props.emptyLabel ?? (messages.noResults ?? 'No results');
  const enabled = found.filter(item => !item.disabled);
  const active = enabled.find(opt => opt.value === cursor) ?? enabled[0];
  const text = draft ?? props.options.find(opt => opt.value === value)?.label ?? (props.manualFilter && last?.value === value ? last.label : '');
  function search(query: string | null) {
    props.onQueryChange?.(query);
    edit(query);
    move('');
  }
  function choose(item: ComboOption) {
    if (item.disabled || props.disabled) return;
    if (props.manualFilter) remember(item);
    search(null);
    set(item.value);
  }
  return { status, open, value, text, found, enabled, active, search, choose, move };
}
