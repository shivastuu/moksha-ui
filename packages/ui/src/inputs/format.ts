/** Keeps digits only */
export const digitsOnly = (text: string) => text.replace(/\D/g, '');

/** Splits digits into groups, for example [5, 5] → "98765 43210" */
export function groupDigits(digits: string, groups: number[], separator = ' ') {
  const parts: string[] = [];
  let index = 0;
  for (const size of groups) {
    if (index >= digits.length) {
      break;
    }
    parts.push(digits.slice(index, index + size));
    index += size;
  }
  if (index < digits.length) {
    parts.push(digits.slice(index));
  }
  return parts.join(separator);
}

/** Indian mobile number: "98765 43210" */
export const formatPhone = (digits: string) => groupDigits(digits, [5, 5]);

/** 10 digits starting with 6–9 */
export const isValidIndianMobile = (digits: string) => /^[6-9]\d{9}$/.test(digits);

export { formatAmount, parseAmount } from './money';

/** Normalize an explicit international prefix only when it matches the selected calling code. */
export function parsePhone(text: string, countryCode = '+91', length?: number) {
  const input = text.trim().replace(/[()\s.-]/g, '');
  if (!/^\+[1-9]\d{0,2}$/.test(countryCode) || !/^\+?\d+$/.test(input)) return '';
  const international = input.startsWith('00') ? '+' + input.slice(2) : input;
  if (international.startsWith('+') && !international.startsWith(countryCode)) return '';
  let national = international.startsWith('+') ? international.slice(countryCode.length) : international;
  if (countryCode === '+44' && national.length > 1) national = national.replace(/^0/, '');
  if (countryCode === '+91' && !international.startsWith('+')) {
    if (/^91\d{10}$/.test(national)) national = national.slice(2);
    if (/^0\d{10}$/.test(national)) national = national.slice(1);
  }
  const limit = Math.min(16 - countryCode.length, length ?? (countryCode === '+91' || countryCode === '+44' ? 10 : 15));
  return national.length <= limit ? national : '';
}

/** Bank account number in groups of four: "1234 5678 9012" */
export const formatAccountNumber = (digits: string) => groupDigits(digits, Array(5).fill(4));

/** Hides all but the last `visible` digits: "•••• •••• 9012" */
export function maskAccountNumber(digits: string, visible = 4) {
  if (digits.length <= visible) {
    return digits;
  }
  return formatAccountNumber('•'.repeat(digits.length - visible) + digits.slice(-visible));
}

/** Indian bank account numbers are 9 to 18 digits */
export const isValidAccountNumber = (digits: string) => /^\d{9,18}$/.test(digits);
