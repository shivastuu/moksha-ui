'use client';
import { useState } from 'react';
import { formatMoney, isValidAmount, toMinorUnits } from '@moksha-ui/core';
import { useRegion } from '@moksha-ui/core/theme';
import { BankCard } from '@moksha-ui/core/BankCard';
import { Button } from '@moksha-ui/core/Button';
import { Combobox } from '@moksha-ui/core/Combobox';
import { DetailRow } from '@moksha-ui/core/DetailRow';
import { Receipt } from '@moksha-ui/core/Receipt';
import { Stack } from '@moksha-ui/core/Stack';
import { StatCard } from '@moksha-ui/core/StatCard';
import { Text } from '@moksha-ui/core/Text';
import { AmountField } from '@moksha-ui/core/AmountField';

const people = ['Mina Park', 'Sam Lee', 'Priya Rao'].map(label => ({ label, value: label }));

// Local simulation. A real transfer must be authorized and settled by a server.
export default function Banking() {
  const { locale, currency = 'INR' } = useRegion();
  const digits = new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  const scale = 10 ** digits;
  const [balance, update] = useState(2500 * scale);
  const [last, record] = useState({ name: '', amount: 0 });
  const [amount, edit] = useState('');
  const [invalid, reject] = useState(false);
  const [payee, select] = useState('');
  const [screen, go] = useState('home');
  const units = !invalid && isValidAmount(amount, digits) ? toMinorUnits(amount, digits) : 0n;
  const valid = payee && units > 0n && units <= BigInt(balance);
  const money = (value = 0) => formatMoney(value / scale, { locale, currencyCode: currency });
  if (screen === 'done') return <Stack>
    <Receipt status="success" statusLabel="Demo transfer" title={'Sent to ' + payee} amount={Number(units) / scale}
      details={[{ label: 'Available balance', value: money(balance) }]} />
    <Button onPress={() => { edit(''); select(''); go('home'); }}>Back to accounts</Button>
  </Stack>;
  return <Stack>
    <StatCard label="Everyday account" value={money(balance)} caption="Available balance · Demo account" />
    {screen === 'home' ? <>
      <BankCard label="Everyday" holder="Alex Morgan" last4="4821" expiry="08/30" />
      <Text weight="semibold">Recent activity</Text>
      {!!last.name && <DetailRow label={last.name} value={'−' + money(last.amount)} />}
      <DetailRow label="City transit" value={'−' + money(12 * scale)} />
      <DetailRow label="Salary" value={'+' + money(1600 * scale)} />
      <Button onPress={() => go('send')}>Send money</Button>
    </> : screen === 'send' ? <>
      <Combobox label="Recipient" placeholder="Search contacts" value={payee} onValueChange={select} options={people} />
      <AmountField label="Amount" value={amount} onChangeText={edit} onInvalidInputChange={reject}
        error={units > BigInt(balance) ? 'Insufficient balance' : undefined} />
      <Button disabled={!valid} onPress={() => go('review')}>Review transfer</Button>
      <Button variant="ghost" onPress={() => go('home')}>Cancel</Button>
    </> : <>
      <DetailRow label="Recipient" value={payee} />
      <DetailRow label="Transfer" value={money(Number(units))} />
      <Button disabled={!valid} onPress={() => { record({ name: payee, amount: Number(units) }); update(balance - Number(units)); go('done'); }}>Simulate transfer</Button>
      <Button variant="secondary" onPress={() => go('send')}>Edit transfer</Button>
    </>}
  </Stack>;
}
