'use client';
import { useState } from 'react';
import { Stack } from '@moksha-ui/core/Stack';
import { DetailRow } from '@moksha-ui/core/DetailRow';
import { NumberStepper } from '@moksha-ui/core/NumberStepper';
import { Button } from '@moksha-ui/core/Button';
import { formatMoney } from '@moksha-ui/core';
import { useRegion } from '@moksha-ui/core/hooks';

export default function Checkout() {
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState(false);
  const { locale, currency } = useRegion();
  return <Stack>
    <DetailRow label="Notebook" value={'× ' + quantity} />
    {!review && <NumberStepper label="Quantity" min={1} max={10} value={quantity} onValueChange={setQuantity} />}
    <DetailRow label="Total" value={formatMoney(25 * quantity, { locale, currencyCode: currency })} />
    <Button onPress={() => setReview(!review)}>{review ? 'Edit order' : 'Review order'}</Button>
  </Stack>;
}
