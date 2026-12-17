import type { AutoFormField, FormErrors } from './AutoForm.shared';
import { formatAmount, isValidAccountNumber, isValidIndianMobile } from '../inputs/format';
import type { Region } from '../locales/context';
import { en } from '../locales/en';
import { compareAmounts, decimalLimit, isValidAmount, moneySettings } from '../inputs/money';

/** Keeps the field names as literal types, so `onSubmit` knows exactly which values it gets */
export const defineFields = <const F extends readonly AutoFormField[]>(fields: F) => fields;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function typeError(field: AutoFormField, value: string, region: Partial<Region>) {
  const m = region.messages ?? en;
  switch (field.type) {
    case 'email':
      return emailPattern.test(value) ? undefined : m.email;
    case 'phone': {
      const code = field.countryCode ?? region.countryCode ?? '+91';
      const valid = /^\+[1-9]\d{0,2}$/.test(code) && /^\d+$/.test(value) && value.length + code.length <= 16
        && (field.nationalLength === undefined ? value.length >= 4 : value.length === field.nationalLength);
      if (code === '+91' && !isValidIndianMobile(value)) return m.mobile;
      if (code === '+44' && !/^[1-9]\d{8,9}$/.test(value)) return m.phone;
      return valid ? undefined : m.phone;
    }
    case 'amount': {
      const { symbol, decimals, locale } = moneySettings({ ...field, locale: field.locale ?? region.locale, currencyCode: field.currencyCode ?? region.currency });
      if (!isValidAmount(value, decimals)) return field.invalidInputMessage ?? m.amount;
      const currency = field.currency ?? symbol;
      for (const key of ['min', 'max'] as const) {
        const limit = field[key];
        if (limit === undefined) continue;
        const bound = decimalLimit(limit);
        const comparison = compareAmounts(value, bound);
        if (key === 'min' ? comparison < 0 : comparison > 0) {
          return m[key].replace('{x}', () => currency + ' ' + formatAmount(bound, locale));
        }
      }
      return undefined;
    }
    case 'account':
      return isValidAccountNumber(value) ? undefined : m.account;
    case 'otp': {
      const length = field.length ?? 6;
      return /^\d+$/.test(value) && value.length === length ? undefined : m.otp.replace('{x}', String(length));
    }
  }
  return undefined;
}

/**
 * Errors for every field that has one. Checks run in order: required, the type's own check
 * (mobile number, amount limits, account number, OTP length, email), `matches`, then `validate`.
 * Pure, so a server can run the same checks on the same field list
 */
export function validateForm<F extends readonly AutoFormField[]>(fields: F, values: Record<string, string>, region: Partial<Region> = {}) {
  const m = region.messages ?? en;
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const value = values[field.name] ?? '';
    let error: string | undefined;
    if (typeof value !== 'string') {
      error = m.text;
    } else if (!value) {
      // OTP labels are usually instructions ("Enter OTP"), so say how many digits instead
      error = !field.required ? undefined : field.type === 'otp' ? typeError(field, value, region) : m.required.replace('{x}', () => field.label);
    } else {
      error = typeError(field, value, region);
      if (!error && field.matches !== undefined && value !== values[field.matches]) {
        const other = fields.find((item) => item.name === field.matches);
        error = m.matches.replace('{x}', () => other?.label ?? field.matches!);
      }
      error ??= field.validate?.(value, values);
    }
    if (error) {
      errors[field.name] = error;
    }
  }
  return errors as FormErrors<F>;
}
