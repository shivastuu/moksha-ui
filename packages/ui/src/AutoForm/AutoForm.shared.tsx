'use client';

import { useRef, useState, type ComponentType, type ReactNode } from 'react';
import type { ButtonProps } from '../Button/Button.shared';
import type { AccountNumberFieldProps, AmountFieldProps, PhoneFieldProps } from '../inputs/fields.shared';
import { formatAmount, isValidAccountNumber, isValidIndianMobile } from '../inputs/format';
import { useRegion, type Region } from '../locales/context';
import { en, type Messages } from '../locales/en';
import { compareAmounts, decimalLimit, isValidAmount, moneySettings } from '../inputs/money';
import type { OtpFieldProps } from '../OtpField/OtpField.shared';
import type { FieldHandle, TextFieldProps } from '../TextField/TextField.shared';

/** Props AutoForm sets on every field itself */
type Wired = 'onInvalidInputChange' | 'value' | 'defaultValue' | 'onChangeText' | 'error' | 'ref' | 'onSubmitEditing' | 'returnKeyType';

interface Rules {
  /** Key of this field in the submitted values */
  name: string;
  /** Shows an error when left empty */
  required?: boolean;
  /** Name of another field this one must equal, like a confirm account number */
  matches?: string;
  /** Your own check: return an error message, or nothing when the value is fine. Runs after the built-in checks */
  validate?: (value: string, values: Record<string, string>) => string | undefined;
  /** Starting value */
  defaultValue?: string;
}

/** One field of an AutoForm: its type, its rules, and any props of the matching component */
export type AutoFormField =
  | (Rules & { type: 'text' | 'email' | 'password' } & Omit<TextFieldProps, Wired>)
  | (Rules & { type: 'phone' } & Omit<PhoneFieldProps, Wired>)
  | (Rules & {
      type: 'amount';
      /** Smallest amount allowed */
      min?: number | string;
      /** Largest amount allowed */
      max?: number | string;
    } & Omit<AmountFieldProps, Wired>)
  | (Rules & { type: 'account' } & Omit<AccountNumberFieldProps, Wired>)
  | (Rules & { type: 'otp' } & Omit<OtpFieldProps, Wired>);

/** Submitted values, keyed by field name. Amounts are plain number strings like "1234.50" */
export type FormValues<F extends readonly AutoFormField[]> = Record<F[number]['name'], string>;

export type FormErrors<F extends readonly AutoFormField[]> = Partial<FormValues<F>>;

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

export interface AutoFormProps<F extends readonly AutoFormField[]> {
  fields: F;
  /**
   * Called with every value once all fields pass. While it runs, the submit button shows a spinner.
   * Return `{ fieldName: message }` to show errors from your server on those fields
   */
  onSubmit: (values: FormValues<F>) => void | FormErrors<F> | Promise<void | FormErrors<F>>;
  /** @default 'Submit' */
  submitLabel?: string;
  /** Report a rejected submission without exposing server details in the UI. */
  onSubmitError?: (reason: unknown) => void;
  /** Id for tests, on the form. The submit button gets `${testID}-submit` */
  testID?: string;
}

interface PlatformComponents {
  ErrorMessage: ComponentType<{ message: string }>;
  Form: ComponentType<{ children: ReactNode; testID?: string }>;
  Button: ComponentType<ButtonProps>;
  TextField: ComponentType<TextFieldProps>;
  PhoneField: ComponentType<PhoneFieldProps>;
  AmountField: ComponentType<AmountFieldProps>;
  AccountNumberField: ComponentType<AccountNumberFieldProps>;
  OtpField: ComponentType<OtpFieldProps>;
}

type FieldProps = Omit<TextFieldProps, 'label'> & { label: string; onBlur?: () => void };

export function createAutoForm(ui: PlatformComponents) {
  // Each config was type-checked against its component's props in AutoFormField
  const components = {
    text: ui.TextField,
    email: ui.TextField,
    password: ui.TextField,
    phone: ui.PhoneField,
    amount: ui.AmountField,
    account: ui.AccountNumberField,
    otp: ui.OtpField,
  } as Record<AutoFormField['type'], ComponentType<FieldProps>>;
  const presets: Partial<Record<AutoFormField['type'], Partial<TextFieldProps>>> = {
    email: { inputMode: 'email', autoComplete: 'email' },
    password: { secureTextEntry: true, autoComplete: 'current-password' },
  };

  return function AutoForm<const F extends readonly AutoFormField[]>({
    fields,
    onSubmit,
    submitLabel, onSubmitError,
    testID,
  }: AutoFormProps<F>) {
    const region = useRegion();
    const [failed, setFailed] = useState(false);
    const [edited, setEdited] = useState<Record<string, string>>({});
    const [visited, setVisited] = useState<Record<string, boolean>>({});
    const [submitted, setSubmitted] = useState(false);
    const [serverErrors, setServerErrors] = useState<Record<string, string | undefined>>({});
    const [submitting, setSubmitting] = useState(false);
    const invalid = useRef(new Set<string>());
    const busy = useRef(false);
    const handles = useRef<Record<string, FieldHandle | null>>({});

    const values: Record<string, string> = Object.fromEntries(
      fields.map((field) => [field.name, edited[field.name] ?? field.defaultValue ?? ''])
    );
    const errors: Record<string, string | undefined> = validateForm(fields, values, region);

    /** Focuses the first field with an error; false when there is none */
    const focusFirst = (found: Record<string, string | undefined>) => {
      const first = fields.find((field) => found[field.name]);
      if (first) {
        handles.current[first.name]?.focus();
      }
      return !!first;
    };

    const submit = async () => {
      // A ref, not state, so a double tap in the same frame cannot submit twice
      if (busy.current) {
        return;
      }
      setSubmitted(true);
      const invalidField = fields.find(field => (field.type === 'phone' || field.type === 'amount') && invalid.current.has(field.name));
      if (invalidField) {
        handles.current[invalidField.name]?.focus();
        return;
      }
      if (focusFirst(errors)) {
        return;
      }
      busy.current = true;
      setFailed(false);
      setSubmitting(true);
      try {
        const result = await onSubmit(values as FormValues<F>);
        if (result) {
          setServerErrors(result);
          focusFirst(result);
        }
      } catch (reason) {
        setFailed(true);
        onSubmitError?.(reason);
      } finally {
        busy.current = false;
        setSubmitting(false);
      }
    };

    return (
      <ui.Form testID={testID}>
        {fields.map((field, index) => {
          const { name, type, matches, validate, defaultValue, min, max, onBlur, ...props } = field as AutoFormField & {
            min?: number | string;
            max?: number | string;
            onBlur?: () => void;
          };
          const Field = components[type];
          const next = fields[index + 1];
          return (
            <Field
              key={name}
              {...presets[type]}
              {...props}
              {...(type === 'amount' || type === 'phone' ? {
                onInvalidInputChange: (bad: boolean) => {
                  if (bad) invalid.current.add(name);
                  else invalid.current.delete(name);
                },
              } : {})}
              ref={(handle: FieldHandle | null) => {
                handles.current[name] = handle;
              }}
              value={values[name]}
              onChangeText={(value: string) => {
                setEdited((current) => ({ ...current, [name]: value }));
                setServerErrors((current) => ({ ...current, [name]: undefined }));
              }}
              onBlur={() => {
                setVisited((current) => ({ ...current, [name]: true }));
                onBlur?.();
              }}
              onSubmitEditing={() => (next ? handles.current[next.name]?.focus() : submit())}
              returnKeyType={next ? 'next' : 'go'}
              error={serverErrors[name] ?? (submitted || visited[name] ? errors[name] : undefined)}
            />
          );
        })}
        {failed && <ui.ErrorMessage message={region.messages.failure} />}
        <ui.Button fullWidth loading={submitting} onPress={submit} testID={testID ? `${testID}-submit` : undefined}>
          {submitLabel ?? region.messages.submit}
        </ui.Button>
      </ui.Form>
    );
  };
}
