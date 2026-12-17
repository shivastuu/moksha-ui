import { isValidIBAN, isValidBIC } from 'ibantools';
import { getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';
import type { AutoFormField } from '../AutoForm/AutoForm.shared';

export { isValidBIC, isValidIBAN, getCountryCallingCode };
export type { CountryCode };

/** Require an exact region match, including for countries with shared calling codes. */
export function toE164(input: string, region: CountryCode) {
  const phone = parsePhoneNumberFromString(input, { defaultCountry: region, extract: false });
  if (phone?.country === region && !phone.ext && phone.isValid()) return phone.number;
  return undefined;
}

export function phoneField(name: string, label: string, region: CountryCode, invalidMessage: string) {
  const countryCode = '+' + getCountryCallingCode(region);
  return {
    type: 'phone', name, label, countryCode,
    validate: (value: string) => toE164(countryCode + value, region) === countryCode + value ? undefined : invalidMessage,
  } satisfies AutoFormField;
}

/** Keep unsupported characters visible so the user can correct them. */
export function ibanField(name: string, label: string, invalidMessage: string) {
  return {
    type: 'text', name, label,
    parse: (value: string) => value.replace(/\s/g, '').toUpperCase(),
    format: (value: string) => value.replace(/(.{4})(?=.)/g, '$1 '),
    validate: (value: string) => /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(value) && isValidIBAN(value) ? undefined : invalidMessage,
  } satisfies AutoFormField;
}
