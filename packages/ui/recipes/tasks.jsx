'use client';
import { useState } from 'react';
import { Checkbox } from '@moksha-ui/core/Checkbox';
import { ProgressBar } from '@moksha-ui/core/ProgressBar';
import { Stack } from '@moksha-ui/core/Stack';

export default function Tasks() {
  const labels = ['Outline', 'Review', 'Share'];
  const [checked, setChecked] = useState(labels.map(() => false));
  return <Stack>
    <ProgressBar label="Tasks complete" max={labels.length} value={checked.filter(Boolean).length} />
    {labels.map((label, i) => <Checkbox key={label} label={label} checked={checked[i]}
      onCheckedChange={value => setChecked(checked.map((old, j) => j === i ? value : old))} />)}
  </Stack>;
}
