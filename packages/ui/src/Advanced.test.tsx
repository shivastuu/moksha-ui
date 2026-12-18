import { de } from './locales/de';
import { act, cleanup, waitFor, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Combobox, DataTable, VirtualizedList, useAsyncOptions, MokshaProvider, useBreakpoint } from './index';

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

it('pages after sorting exact decimals, limits rendered rows and localizes controls', () => {
  const rows = ['9007199254740993.02', '9007199254740993.01', '-1.5'].map(n => ({ id: n, n }));
  render(<MokshaProvider messages={de}><DataTable label="Beträge" rows={rows} pageSize={2}
    columns={[{ key: 'n', label: 'Betrag', sortable: true, numeric: true }]} /></MokshaProvider>);
  fireEvent.click(screen.getByText('Nächste Seite'));
  expect(screen.getAllByRole('cell')).toHaveLength(1);
  fireEvent.click(screen.getByText('Betrag'));
  expect(screen.getByRole('status').textContent).toBe('Seite 1 von 2');
  expect(screen.getAllByRole('cell').map(el => el.textContent)).toEqual(['-1.5', '9007199254740993.01']);
});

it('requests server pages and preserves the order provided by the server', () => {
  const change = vi.fn(), sort = vi.fn();
  render(<DataTable label="Results" rows={[{ id: 'z' }, { id: 'a' }]} pageSize={2} totalRows={50} page={3}
    columns={[{ key: 'id', label: 'Name', sortable: true }]} onSort={sort} onPageChange={change} />);
  fireEvent.click(screen.getByText('Next page'));
  expect(change).toHaveBeenCalledWith(4);
  fireEvent.click(screen.getByText('Name'));
  expect(change).toHaveBeenLastCalledWith(1);
  expect(sort).toHaveBeenCalledWith('id', false);
  expect(screen.getAllByRole('cell')[0]?.textContent).toBe('z');
});

it('aborts stale searches and keeps the selected remote label after closing', async () => {
  const pending = new Map<string, { signal: AbortSignal; finish: (value: string) => void }>();
  const load = (query: string, signal: AbortSignal) => new Promise<{ value: string; label: string }[]>(resolve =>
    pending.set(query, { signal, finish: label => resolve([{ value: query, label }]) }));
  function Search() {
    return <Combobox label="City" {...useAsyncOptions(load, 0)} />;
  }
  render(<Search />);
  const field = screen.getByRole('combobox') as HTMLInputElement;
  fireEvent.change(field, { target: { value: 'd' } });
  await waitFor(() => expect(pending.has('d')).toBe(true));
  fireEvent.change(field, { target: { value: 'del' } });
  await waitFor(() => expect(pending.has('del')).toBe(true));
  expect(pending.get('d')!.signal.aborted).toBe(true);
  await act(async () => pending.get('del')!.finish('New Delhi'));
  await act(async () => pending.get('d')!.finish('Dubai'));
  expect(screen.getByRole('option').textContent).toBe('New Delhi');
  fireEvent.keyDown(field, { key: 'Enter' });
  expect(field.value).toBe('New Delhi');
  expect(pending.get('del')!.signal.aborted).toBe(true);
});

it('limits matches and moves the active descendant to the last enabled result', () => {
  render(<Combobox label="Place" options={['A','B','C'].map(value => ({ label: value, value }))} maxResults={2} />);
  const input = screen.getByRole('combobox');
  fireEvent.focus(input);
  fireEvent.keyDown(input, { key: 'End' });
  expect(screen.getAllByRole('option')).toHaveLength(2);
  expect(input.getAttribute('aria-activedescendant')).toBe(screen.getByText('B').id);
});

it('indexes variable row heights without mounting the entire list', () => {
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), label: 'Row ' + i }));
  render(<VirtualizedList label="Rows" items={items} height={120} getRowHeight={(_, i) => i % 2 ? 80 : 40} />);
  const list = screen.getByRole('list');
  fireEvent.scroll(list, { target: { scrollTop: 54000 } });
  expect(screen.getByText('Row 901').parentElement?.style.top).toBe('54040px');
  expect(screen.getAllByRole('listitem').length).toBeLessThan(12);
});

it('updates the shared breakpoint on resize', () => {
  function Layout() { return <span>{useBreakpoint()}</span>; }
  const width = window.innerWidth;
  render(<Layout />);
  try {
    for (const [size, label] of [[320, 'small'], [600, 'medium'], [1024, 'large']] as const) {
      Object.assign(window, { innerWidth: size });
      fireEvent(window, new Event('resize'));
      expect(screen.getByText(label)).toBeTruthy();
    }
  } finally { Object.assign(window, { innerWidth: width }); }
});
