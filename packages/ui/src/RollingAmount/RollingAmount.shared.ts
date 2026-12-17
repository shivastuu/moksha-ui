import { formatMoney, numberProfile, type MoneyOptions } from '../inputs/money';

export type RollingAmountSize = 'md' | 'lg' | 'xl' | 'hero';

export interface RollingAmountProps extends MoneyOptions {
  hiddenLabel?: string;
  value: number;
  /** @default '₹' */
  currency?: string;
  /** Rolls every digit away into a dot, for a "hide balance" toggle. Screen readers hear "Balance hidden" */
  hidden?: boolean;
  /** md, lg, xl map to the xl, 2xl and 3xl font sizes; hero is 1.5 times 3xl, for the main balance @default 'lg' */
  size?: RollingAmountSize;
  /** Rolls each digit up from 0 when it first appears @default true */
  rollOnMount?: boolean;
  testID?: string;
}

export const hiddenRow = 10;

export function amountText(props: RollingAmountProps) {
  const { digits, decimal } = numberProfile(props.locale);
  const text = formatMoney(props.value, props);
  const chars = Array.from(text);
  const start = chars.findIndex(c => digits.includes(c));
  const end = chars.length - [...chars].reverse().findIndex(c => digits.includes(c));
  const grouped = chars.slice(start, end).join('');
  // Keep the original arbitrary prefix API when an app overrides the currency symbol.
  const prefix = props.currency === undefined ? chars.slice(0, start).join('') : (props.value < 0 ? '-' : '') + props.currency;
  const suffix = props.currency === undefined ? chars.slice(end).join('') : '';
  const spoken = props.hidden ? props.hiddenLabel ?? 'Balance hidden' : prefix + grouped + suffix;
  return { prefix, suffix, grouped, spoken, digits, decimal, reelDigits: [...digits, '•'] };
}

/**
 * Each character with a key counted from the right, so a digit keeps its reel when the number
 * grows or shrinks (the units reel stays the units reel from 9,999 to 10,000)
 */
export const reels = (grouped: string, decimal: string, digits: string[]) => {
  const dot = Array.from(grouped).indexOf(decimal);
  return [...grouped].map((char, index, all) => ({
    char,
    place: all.length - 1 - index,
    digit: digits.includes(char) ? digits.indexOf(char) : null,
    /** Decimals are drawn smaller, like most banking apps */
    fraction: dot !== -1 && index >= dot,
  }));
};
