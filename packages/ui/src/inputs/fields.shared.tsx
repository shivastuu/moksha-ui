'use client';

import { useRegion } from '../locales/context';
import { useState, type ComponentType } from 'react';
import type { TextFieldProps } from '../TextField/TextField.shared';
import {
  digitsOnly,
  formatAccountNumber,
  formatAmount,
  formatPhone,
  maskAccountNumber,
  parsePhone,
  groupDigits,
} from './format';

import { moneySettings, numberProfile, readAmount, type MoneyOptions } from './money';

type Preset<Fixed extends keyof TextFieldProps> = Omit<TextFieldProps, Fixed | 'parseEdit'>;

interface StrictInput {
  invalidInputMessage?: string;
  onInvalidInputChange?: (invalid: boolean) => void;
}

// Rejected text stays visible for correction but never becomes a usable raw value.
function useDraft(read: (text: string, previous: string) => string | null, notify?: StrictInput['onInvalidInputChange']) {
  const [draft, setDraft] = useState('');
  return {
    draft,
    parseEdit(text: string, previous: string) {
      const value = text ? read(text, draft ? '' : previous) : '';
      setDraft(value === null ? text : '');
      notify?.(value === null);
      return value ?? '';
    },
  };
}

export interface PhoneFieldProps extends Preset<'format' | 'parse' | 'inputMode' | 'prefix' | 'maxLength'>, StrictInput {
  /** Selected calling code including the plus sign. Defaults to +91. */
  countryCode?: string;
  nationalLength?: number;
  groups?: number[];
}

export function createPhoneField(TextField: ComponentType<TextFieldProps>) {
  return function PhoneField({
    countryCode, groups, nationalLength, invalidInputMessage,
    onInvalidInputChange, ...props
  }: PhoneFieldProps) {
    const region = useRegion();
    countryCode ??= region.countryCode ?? '+91';
    invalidInputMessage ??= region.messages.checkPhone;
    const { draft, parseEdit } = useDraft(text => parsePhone(text, countryCode, nationalLength) || null, onInvalidInputChange);
    return (
      <TextField
        {...props}
        inputMode="tel"
        autoComplete="tel-national"
        prefix={countryCode}
        format={v => !v ? draft : groups ? groupDigits(v, groups) : countryCode === '+91' ? formatPhone(v) : v}
        parse={digitsOnly}
        parseEdit={parseEdit}
        error={draft ? invalidInputMessage : props.error}
      />
    );
  };
}

export interface AmountFieldProps extends Preset<'format' | 'parse' | 'inputMode' | 'prefix'>, StrictInput, MoneyOptions {
  /** Optional display prefix overriding the ISO currency symbol. */
  currency?: string;
}

export function createAmountField(TextField: ComponentType<TextFieldProps>) {
  return function AmountField({
    currency, currencyCode, locale, decimals, invalidInputMessage,
    onInvalidInputChange, maxLength, ...props
  }: AmountFieldProps) {
    const region = useRegion();
    locale ??= region.locale ?? 'en-IN';
    currencyCode ??= region.currency;
    invalidInputMessage ??= region.messages.amount;
    const settings = moneySettings({ locale, currencyCode, decimals });
    const prefix = currency ?? settings.symbol;
    const { ascii, ungroup } = numberProfile(locale);
    const { draft, parseEdit } = useDraft((text, previous) => {
      const raw = readAmount(text, settings.decimals, locale, prefix, previous);
      return raw && maxLength !== undefined && raw.length > maxLength ? null : raw;
    }, onInvalidInputChange);
    return (
      <TextField
        {...props}
        inputMode={settings.decimals > 0 ? 'decimal' : 'numeric'}
        prefix={prefix}
        format={v => v ? formatAmount(v, locale) : draft}
        parse={text => draft ? text : ungroup(ascii(text))}
        parseEdit={parseEdit}
        error={draft ? invalidInputMessage : props.error}
      />
    );
  };
}

export interface AccountNumberFieldProps extends Preset<'format' | 'parse' | 'inputMode' | 'maxLength'> {
  /** Shows only the last four digits while the field is not focused @default true */
  maskWhenBlurred?: boolean;
}

export function createAccountNumberField(TextField: ComponentType<TextFieldProps>) {
  return function AccountNumberField({ maskWhenBlurred = true, onFocus, onBlur, ...props }: AccountNumberFieldProps) {
    const [focused, setFocused] = useState(false);
    return (
      <TextField
        inputMode="numeric"
        autoComplete="off"
        maxLength={18}
        parse={digitsOnly}
        format={focused || !maskWhenBlurred ? formatAccountNumber : maskAccountNumber}
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        {...props}
      />
    );
  };
}

export type SearchFieldProps = Preset<'inputMode' | 'prefix'>;

export function createSearchField(TextField: ComponentType<TextFieldProps>, SearchIcon: ComponentType) {
  return function SearchField({ hideLabel = true, clearable = true, ...props }: SearchFieldProps) {
    return (
      <TextField inputMode="search" prefix={<SearchIcon />} hideLabel={hideLabel} clearable={clearable} {...props} />
    );
  };
}
