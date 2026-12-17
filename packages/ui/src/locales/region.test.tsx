import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AmountField, AutoForm, MokshaProvider, parsePhone, validateForm } from '../index';
import { ibanField, phoneField, toE164 } from '../inputs/international';
import { de } from './de';

afterEach(cleanup);

const amount = { type: 'amount', name: 'a', label: 'Total' } as const;
it('compares decimal amounts above the safe precision of floating point arithmetic', () => {
  const limits = [{ ...amount, min: '999999999999999.99', max: 1000000000000000 }];
  expect(validateForm(limits, { a: '1000000000000000.01' }).a).toMatch(/Maximum/);
  expect(validateForm(limits, { a: '999999999999999.98' }).a).toMatch(/Minimum/);
  expect(validateForm(limits, { a: '01000000000000000.0' })).toEqual({});
  expect(validateForm([{ ...amount, max: '9007199254740993.00' }], { a: '9007199254740993.01' }).a).toBeTruthy();
  expect(validateForm([{ ...amount, min: 1e-7, decimals: 8 }], { a: '0.00000009' }).a).toBeTruthy();
});

it('handles UK national and international trunk prefixes without changing Italian numbers', () => {
  for (const input of ['+44 (0)7700 900123', '0044 7700 900123', '07700900123']) {
    expect(parsePhone(input, '+44')).toBe('7700900123');
  }
  expect(parsePhone('+39 02 12345678', '+39')).toBe('0212345678');
  expect(toE164('020 7946 0018', 'GB')).toBe('+442079460018');
  expect(toE164('+44 20 7946 0018', 'US')).toBeUndefined();
  expect(validateForm([phoneField('p', 'Phone', 'US', 'Invalid')], { p: '0000000000' }).p).toBe('Invalid');
});

it('checks national IBAN structure and checksum', () => {
  const field = ibanField('b', 'Account', 'Invalid IBAN');
  const b = field.parse('gb82 west 1234 5698 7654 32');
  expect(validateForm([field], { b })).toEqual({});
  expect(validateForm([field], { b: b.slice(0, -1) + '1' }).b).toBe('Invalid IBAN');
});

it('inherits localized defaults and honors overrides, including form validation', () => {
  const submit = vi.fn();
  render(<MokshaProvider locale="de-DE" currency="JPY" messages={de} colorScheme="system">
    <AutoForm fields={[{ ...amount, required: true }]} onSubmit={submit} />
    <AmountField label="Price" currencyCode="EUR" defaultValue="1200.01" />
  </MokshaProvider>);
  expect(screen.getByDisplayValue('1.200,01')).toBeTruthy();
  expect(screen.getByText('€')).toBeTruthy();
  fireEvent.click(screen.getByText('Absenden'));
  expect(screen.getByText('Total ist erforderlich')).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/Total/), { target: { value: '2,30' } });
  fireEvent.click(screen.getByText('Absenden'));
  expect(submit).not.toHaveBeenCalled();
});

it('reports rejected submissions safely and allows retry', async () => {
  const submit = vi.fn().mockRejectedValueOnce(new Error('private')).mockResolvedValueOnce(undefined);
  render(<AutoForm fields={[amount]} onSubmit={submit} />);
  fireEvent.click(screen.getByRole('button'));
  expect((await screen.findByRole('alert')).textContent).toMatch(/try again/);
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  expect(submit).toHaveBeenCalledTimes(2);
});
