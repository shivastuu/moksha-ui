import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import {
  AmountField, AutoForm, Receipt, TransactionRow, formatAmount, formatMoney, parseAmount, parsePhone, toMinorUnits, validateForm,
} from '../index';

afterEach(cleanup);

it.each(['NaN', 'oops', '1e3', '-500', '1.2.3', '1,50', '9.999', '1500.75.1', '1 23'])('rejects malformed amounts %s', text => {
  expect(parseAmount(text)).toBe('');
  expect(validateForm([{ type: 'amount', name: 'x', label: 'Total', required: true, min: 1, max: 1000 }], { x: text }).x).toBeTruthy();
});

it.each(['en-IN', 'en-US', 'fr-FR', 'de-DE', 'ar-EG', 'bn-BD', 'ja-JP', 'es-ES', 'pt-BR', 'de-CH'])(
  'round trips localized amounts exactly in %s', locale => {
    const raw = '9007199254740993.50';
    expect(parseAmount(formatAmount(raw, locale), 2, locale)).toBe(raw);
    expect(toMinorUnits(raw)).toBe(900719925474099350n);
  }
);

it('rejects invalid Money values and checks currency-specific precision', () => {
  expect(() => toMinorUnits('0.001')).toThrow();
  expect(() => formatMoney(NaN)).toThrow();
  const x = { name: 'x', type: 'amount', label: 'Total' } as const;
  expect(validateForm([{ ...x, currencyCode: 'JPY' }], { x: '1.5' }).x).toBeTruthy();
  expect(validateForm([{ ...x, currencyCode: 'KWD' }], { x: '1.005' })).toEqual({});
  expect(validateForm([{ ...x, type: 'otp', length: 4 }], { x: 'abcd' }).x).toBeTruthy();
});

it('supports international calling codes without silently truncating numbers', () => {
  expect(parsePhone('0091 98765-43210')).toBe('9876543210');
  expect(parsePhone('+44 7700 900123', '+44')).toBe('7700900123');
  expect(parsePhone('+1 213 555 0185', '+44')).toBe('');
  expect(parsePhone('98765abc432101')).toBe('');
  expect(parsePhone('98765 43210 99')).toBe('');
  expect(parsePhone('+55 11 99999 8888', '+55')).toBe('11999998888');
});

it('keeps rejected input editable and blocks even optional fields until corrected', () => {
  const submit = vi.fn();
  render(<AutoForm fields={[{ name: 'x', type: 'amount', locale: 'de-DE', currencyCode: 'EUR', label: 'Total' }]} onSubmit={submit} />);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  fireEvent.change(input, { target: { value: '-500' } });
  expect(input.value).toBe('-500');
  expect(input.getAttribute('aria-invalid')).toBe('true');
  fireEvent.click(screen.getByRole('button'));
  expect(submit).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: '1.234,50' } });
  fireEvent.click(screen.getByRole('button'));
  expect(submit).toHaveBeenCalledWith({ x: '1234.50' });
});

it('regroups typing across thousands boundaries and exposes a raw decimal string', () => {
  const change = vi.fn();
  render(<AmountField label="Amount" locale="de-DE" currencyCode="EUR" onChangeText={change} />);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  for (const digit of '1234567,89') fireEvent.change(input, { target: { value: input.value + digit } });
  expect(input.value).toBe('1.234.567,89');
  expect(change).toHaveBeenLastCalledWith('1234567.89');
});

it('keeps spoken amounts consistent with receipts and transaction rows', () => {
  const options = { locale: 'de-DE', currencyCode: 'EUR' };
  const money = formatMoney(1245.5, options);
  const { container } = render(<>
    <Receipt {...options} status="success" statusLabel="Bezahlt" title="Rechnung" amount={1245.5} details={[]} />
    <TransactionRow {...options} name="Fox" amount={1245.5} direction="credit" time="12:00" />
  </>);
  expect(container.querySelector('.ds-visually-hidden')?.textContent).toBe(money);
  expect(container.querySelector('.ds-transaction__amount')?.textContent).toContain(money);
});
