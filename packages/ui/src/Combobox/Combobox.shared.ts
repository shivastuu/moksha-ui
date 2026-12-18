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
  placeholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  testID?: string;
}

export function useChoices(props: ComboboxProps) {
  const [value, set] = useControllableState(props.value, props.defaultValue ?? '', props.onValueChange);
  const { locale } = useRegion();
  const [draft, edit] = useState<string | null>(props.autoFocus ? '' : null);
  const [cursor, move] = useState('');
  const open = draft !== null && !props.disabled;
  const term = draft?.trim().toLocaleLowerCase(locale);
  const found = props.options.filter(opt => !term || (opt.label + ' ' + (opt.keywords ?? '')).toLocaleLowerCase(locale).includes(term));
  const enabled = found.filter(item => !item.disabled);
  const active = enabled.find(opt => opt.value === cursor) ?? enabled[0];
  const text = draft ?? props.options.find(opt => opt.value === value)?.label ?? '';
  function search(query: string | null) {
    edit(query);
    move('');
  }
  function choose(item: ComboOption) {
    if (item.disabled || props.disabled) return;
    search(null);
    set(item.value);
  }
  return { open, value, text, found, enabled, active, search, choose, move };
}
