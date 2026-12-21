'use client';
import { useState } from 'react';
import { formatMoney } from '@moksha-ui/core';
import { useRegion } from '@moksha-ui/core/theme';
import { Button } from '@moksha-ui/core/Button';
import { DetailRow } from '@moksha-ui/core/DetailRow';
import { NumberStepper } from '@moksha-ui/core/NumberStepper';
import { RadioGroup } from '@moksha-ui/core/RadioGroup';
import { Receipt } from '@moksha-ui/core/Receipt';
import { Stack } from '@moksha-ui/core/Stack';
import { Text } from '@moksha-ui/core/Text';
import { TextField } from '@moksha-ui/core/TextField';

// Collect real payments only via a payment provider and a server-created order.
export default function StoreCheckout() {
  const { locale, currency } = useRegion();
  const [qty, count] = useState(1);
  const [delivery, choose] = useState('standard');
  const [address, edit] = useState('');
  const [step, go] = useState('cart');
  const shipping = delivery === 'express' ? 8 : 0;
  const total = qty * 25 + shipping;
  const money = (value = 0) => formatMoney(value, { locale, currencyCode: currency });
  if (step === 'receipt') return <Stack>
    <Receipt status="success" statusLabel="Order simulated" amount={total} title="Order #1048"
      details={[{ label: 'Delivery', value: delivery }, { label: 'Notebooks', value: String(qty) }]} />
    <Button onPress={() => { count(1); edit(''); choose('standard'); go('cart'); }}>New order</Button>
  </Stack>;
  return <Stack>
    <Text variant="title">{step === 'cart' ? 'Your bag' : 'Review order'}</Text>
    <DetailRow label={'Studio notebook × ' + qty} value={money(qty * 25)} />
    {step === 'cart' ? <>
      <NumberStepper label="Quantity" value={qty} min={1} max={12} onValueChange={count} />
      <TextField label="Demo delivery address" value={address} onChangeText={edit} placeholder="12 Market Street" />
      <RadioGroup label="Shipping" value={delivery} onValueChange={choose}
        options={[{ label: 'Standard · Free', value: 'standard' }, { label: 'Express · ' + money(8), value: 'express' }]} />
    </> : <DetailRow label="Ship to" value={address.trim()} />}
    <DetailRow label="Shipping" value={money(shipping)} />
    <DetailRow label="Total" value={money(total)} />
    {step === 'cart' ? <Button disabled={!address.trim()} onPress={() => go('review')}>Review order</Button> : <>
      <Button onPress={() => go('receipt')}>Simulate order</Button>
      <Button variant="secondary" onPress={() => go('cart')}>Edit order</Button>
    </>}
  </Stack>;
}
