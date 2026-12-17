'use client';
import { useState } from 'react';
import { AutoForm } from '@moksha-ui/core/AutoForm';
import { SlideToConfirm } from '@moksha-ui/core/SlideToConfirm';
import { Stack } from '@moksha-ui/core/Stack';
import { Text } from '@moksha-ui/core/Text';
import { Button } from '@moksha-ui/core/Button';

export default function PaymentFlow() {
  const [total, setTotal] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  if (!total) return <AutoForm fields={[{ type: 'amount', name: 'amount', label: 'Amount', required: true, min: '0.01' }]}
    submitLabel="Review" onSubmit={values => setTotal(values.amount)} />;
  return <Stack>
    <Text variant="title">{confirmed ? 'Simulation complete' : 'Review payment'}</Text>
    <Text>{total}</Text>
    {!confirmed && <SlideToConfirm label="Slide to simulate" onConfirm={() => setConfirmed(true)} />}
    <Button onPress={() => { setConfirmed(false); setTotal(''); }}>{confirmed ? 'Start over' : 'Cancel'}</Button>
  </Stack>;
}
