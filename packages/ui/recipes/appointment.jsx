'use client';
import { useState } from 'react';
import { DatePicker } from '@moksha-ui/core/DatePicker';
import { Stack } from '@moksha-ui/core/Stack';
import { Select } from '@moksha-ui/core/Select';
import { Text } from '@moksha-ui/core/Text';

export default function Appointment() {
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  return <Stack>
    <DatePicker label="Visit date" value={day} onValueChange={setDay} />
    <Select label="Time at clinic" options={['09:30', '11:30', '15:00'].map(value => ({ label: value, value }))}
      value={time} onValueChange={setTime} />
    {day && time && <Text>{'Selected slot ' + day + ' · ' + time}</Text>}
  </Stack>;
}
