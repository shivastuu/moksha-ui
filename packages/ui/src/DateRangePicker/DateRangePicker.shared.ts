'use client';

import type { DatePickerProps } from '../DatePicker/DatePicker.shared';
import { useControllableState } from '../utils/useControllableState';

export interface DateRange { start: string; end: string }
export interface DateRangePickerProps extends Omit<DatePickerProps, 'label' | 'value' | 'defaultValue' | 'onValueChange'> {
  startLabel: string;
  endLabel: string;
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
}

export function useRange({ startLabel, endLabel, value, defaultValue, onValueChange, testID, ...rest }: DateRangePickerProps) {
  const [range, set] = useControllableState(value, defaultValue ?? { start: '', end: '' }, onValueChange);
  return {
    start: { ...rest, label: startLabel, testID: testID && testID + '-start', value: range.start,
      onValueChange: (start: string) => set({ start, end: range.end < start ? '' : range.end }) },
    end: { ...rest, label: endLabel, testID: testID && testID + '-end', value: range.end,
      min: range.start && (!rest.min || range.start > rest.min) ? range.start : rest.min,
      onValueChange: (end: string) => set({ ...range, end }) },
  };
}
