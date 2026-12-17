/** The app selects the currency explicitly. Locale only controls the presentation. */
export interface MoneyOptions {
  locale?: string;
  currencyCode?: string;
  decimals?: number;
}

const cache = new Map<string, Intl.NumberFormat>();
function formatter(locale: string, currency?: string, decimals?: number) {
  const key = JSON.stringify([locale, currency, decimals]);
  let instance = cache.get(key);
  if (!instance) {
    instance = new Intl.NumberFormat(locale, {
      ...(currency ? { style: 'currency', currency } : {}),
      ...(decimals === undefined ? {} : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    });
    if (cache.size >= 64) cache.clear();
    cache.set(key, instance);
  }
  return instance;
}

export function moneySettings({ locale = 'en-IN', currencyCode = 'INR', decimals }: MoneyOptions = {}) {
  const fmt = formatter(locale, currencyCode, decimals);
  return {
    locale,
    decimals: decimals ?? fmt.resolvedOptions().maximumFractionDigits ?? 2,
    symbol: fmt.formatToParts(1).find(part => part.type === 'currency')?.value ?? currencyCode,
  };
}

export function formatMoney(value: number, { locale = 'en-IN', currencyCode = 'INR', decimals }: MoneyOptions = {}) {
  if (!Number.isFinite(value)) throw new RangeError('Expected a finite amount');
  return formatter(locale, currencyCode, decimals).format(value);
}

/** Validate raw form values before comparing limits or converting to minor units. */
export function isValidAmount(value: string, decimals = 2) {
  return typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value)
    && (value.split('.')[1]?.length ?? 0) <= decimals && Number.isFinite(Number(value));
}

export function toMinorUnits(value: string, decimals = 2): bigint {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 20 || !isValidAmount(value, decimals)) {
    throw new RangeError('Expected a non-negative decimal within the configured precision');
  }
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole + fraction.padEnd(decimals, '0'));
}

/** Use the locale's actual grouping rules and digit shapes without converting raw strings to floats. */
const profiles = new Map<string, ReturnType<typeof makeProfile>>();
function makeProfile(locale: string) {
  const fmt = formatter(locale);
  const parts = fmt.formatToParts(1234567890.1);
  const digits = Array.from({ length: 10 }, (_, n) => fmt.format(n));
  const decimal = parts.find(p => p.type === 'decimal')?.value ?? '.';
  const group = parts.find(p => p.type === 'group')?.value ?? '';
  const ascii = (s: string) => Array.from(s, c => {
    const i = digits.indexOf(c);
    return i === -1 ? c : String(i);
  }).join('');
  const ungroup = (s: string) => group ? s.split(group).join('') : s;
  return { fmt, decimal, group, digits, ascii, ungroup };
}

export function numberProfile(locale = 'en-IN') {
  let profile = profiles.get(locale);
  if (!profile) {
    if (profiles.size >= 32) profiles.clear();
    profiles.set(locale, profile = makeProfile(locale));
  }
  return profile;
}

export function formatAmount(value: string, locale = 'en-IN') {
  if (!value || !/^\d+\.?\d*$/.test(value)) return value;
  const { fmt, digits, decimal } = numberProfile(locale);
  const [whole, fraction] = value.split('.');
  const grouped = fmt.format(BigInt(whole!));
  return fraction === undefined ? grouped : grouped + decimal + fraction.replace(/\d/g, d => digits[Number(d)]!);
}

/** Strict on paste. Only a one-digit edit to an existing group can leave separators temporarily displaced. */
function editedDigit(before: string, after: string) {
  if (Math.abs(before.length - after.length) !== 1) return false;
  const [long, short] = before.length > after.length ? [before, after] : [after, before];
  let i = 0;
  while (i < short.length && long[i] === short[i]) i++;
  return /\d/.test(long[i]!) && long.slice(i + 1) === short.slice(i);
}

export function readAmount(text: string, decimals: number, locale: string, symbol: string, previous = ''): string | null {
  if (!text) return '';
  const { decimal, group, ascii, ungroup, fmt } = numberProfile(locale);
  let input = text.trim();
  if (symbol && input.startsWith(symbol)) input = input.slice(symbol.length).trimStart();
  else if (symbol && input.endsWith(symbol)) input = input.slice(0, -symbol.length).trimEnd();
  if (group && !group.trim()) input = input.replace(/[ \u00a0\u202f]/g, group);
  const parts = ascii(input).split(decimal);
  const whole = parts[0]!;
  const fraction = parts[1];
  if (parts.length > 2 || !input || (fraction !== undefined &&
      (!decimals || !/^\d*$/.test(fraction) || fraction.length > decimals))) return null;
  const digits = ungroup(whole);
  if (!/^\d*$/.test(digits)) return null;
  if (digits !== whole && ascii(fmt.format(BigInt(digits || '0'))) !== whole &&
      !editedDigit(ascii(previous), ascii(input))) return null;
  if (!digits && fraction === undefined) return null;
  const raw = digits.replace(/^0+(?=\d)/, '') || '0';
  return fraction === undefined ? raw : raw + '.' + fraction;
}

/** Empty string on rejected input. A trailing separator is allowed during editing only. */
export function parseAmount(text: string, decimals = 2, locale = 'en-IN', symbol = '₹') {
  return readAmount(text, decimals, locale, symbol) ?? '';
}

/** Expand the exponent in a numeric limit before comparing base-ten strings. */
export function decimalLimit(limit: string | number) {
  const [mantissa, exponent] = String(limit).split('e');
  if (typeof limit === 'number' && exponent && Number.isFinite(limit) && limit >= 0) {
    const [first, rest = ''] = mantissa!.split('.');
    const digits = first! + rest;
    const point = first!.length + Number(exponent);
    if (point <= 0) return '0.' + '0'.repeat(-point) + digits;
    if (point >= digits.length) return digits.padEnd(point, '0');
    return digits.slice(0, point) + '.' + digits.slice(point);
  }
  if (!/^\d+(\.\d+)?$/.test(String(limit))) throw new RangeError('Expected a non-negative decimal limit');
  return String(limit);
}

export function compareAmounts(value: string, bound: string) {
  const [a, af = ''] = value.replace(/^0+(?=\d)/, '').split('.');
  const [b, bf = ''] = bound.replace(/^0+(?=\d)/, '').split('.');
  if (a!.length !== b!.length) return a!.length - b!.length;
  const left = a + af.padEnd(bf.length, '0');
  const right = b + bf.padEnd(af.length, '0');
  return left === right ? 0 : left > right ? 1 : -1;
}
