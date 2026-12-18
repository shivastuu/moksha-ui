import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Combobox, DataTable, VirtualizedList } from './index';

afterEach(cleanup);

it('combobox filters keywords, skips disabled choices and preserves controlled selection on Escape', () => {
  const change = vi.fn();
  render(<Combobox label="City" value="a" onValueChange={change} options={[
    { label: 'Delhi', value: 'a' }, { label: 'Brooklyn', value: 'b', disabled: true },
    { label: 'Bengaluru', value: 'c', keywords: 'Bangalore' },
  ]} />);
  const field = screen.getByRole('combobox');
  fireEvent.focus(field);
  fireEvent.keyDown(field, { key: 'ArrowDown' });
  fireEvent.keyDown(field, { key: 'Enter' });
  expect(change).toHaveBeenCalledWith('c');
  fireEvent.change(field, { target: { value: 'Bangalore' } });
  expect(screen.getByRole('option').textContent).toBe('Bengaluru');
  fireEvent.keyDown(field, { key: 'Escape' });
  expect((field as HTMLInputElement).value).toBe('Delhi');
  expect(change).toHaveBeenCalledTimes(1);
});

it('sorts numerically without mutating the source', () => {
  const rows = [{ id: 'a', count: 12 }, { id: 'b', count: 2 }];
  render(<DataTable label="Customers" columns={[{ label: 'Count', key: 'count', numeric: true, sortable: true }]} rows={rows} />);
  fireEvent.click(screen.getByRole('button', { name: 'Count' }));
  expect(screen.getAllByRole('cell')[0]?.textContent).toBe('2');
  expect(rows[0]?.count).toBe(12);
});

it('renders a bounded window and handles a smaller data set after scrolling', () => {
  const items = Array.from({ length: 10000 }, (_, i) => ({ id: String(i), label: 'Item ' + i }));
  const { rerender } = render(<VirtualizedList label="History" items={items} />);
  const list = screen.getByRole('list');
  fireEvent.scroll(list, { target: { scrollTop: 480000 - 240 } });
  expect(screen.getAllByRole('listitem').length).toBeLessThan(15);
  expect(list.textContent).toContain('Item 9999');
  rerender(<VirtualizedList label="History" items={items.slice(0, 1)} />);
  expect(list.textContent).toBe('Item 0');
});
