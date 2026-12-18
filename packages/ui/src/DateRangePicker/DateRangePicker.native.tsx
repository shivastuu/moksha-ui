'use client';

import { DatePicker } from '../DatePicker/DatePicker.native';
import { Stack } from '../Stack/Stack.native';
import { useRange, type DateRangePickerProps } from './DateRangePicker.shared';

/** Two inclusive calendar dates. Moving the start past the end clears the end date. */
export function DateRangePicker(props: DateRangePickerProps) {
  const range = useRange(props);
  return <Stack testID={props.testID}><DatePicker {...range.start} /><DatePicker {...range.end} /></Stack>;
}
