import { useLayout } from './VirtualizedList/VirtualizedList.shared';
import { ar } from './locales/ar';
import { fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { MokshaProvider, Combobox, DataTable, DateRangePicker, VirtualizedList } from './index';

it('searches and selects a native option', async () => {
  const pick = jest.fn();
  await render(<Combobox label="City" testID="city" options={[{ label: 'Tokyo', value: 'jp' }]} onValueChange={pick} />);
  await fireEvent.changeText(screen.getByTestId('city'), 'tok');
  await fireEvent.press(screen.getByText('Tokyo'));
  expect(pick).toHaveBeenCalledWith('jp');
});

it('renders a native list and sortable table', async () => {
  const sort = jest.fn();
  await render(<>
    <VirtualizedList label="People" items={[{ id: 'a', label: 'Sam' }]} />
    <DataTable label="Orders" onSort={sort} columns={[{ key: 'qty', label: 'Quantity', sortable: true }]} rows={[{ id: 'a', qty: 4 }]} />
  </>);
  expect(screen.getByText('Sam')).toBeTruthy();
  await fireEvent.press(screen.getByText(/Quantity/));
  expect(sort).toHaveBeenCalledWith('qty', false);
});

it('announces both ends of a date range', async () => {
  await render(<DateRangePicker startLabel="Start" endLabel="End" defaultValue={{ start: '2026-05-18', end: '2026-05-19' }} />);
  expect(screen.getByRole('button', { name: /Start, .*18 May/ })).toBeTruthy();
  expect(screen.getByRole('button', { name: /End, .*19 May/ })).toBeTruthy();
});

it('paginates with localized controls and updates the accessible page summary', async () => {
  await render(<MokshaProvider messages={ar}><DataTable label="الحسابات"
    rows={[{ id: 'a' }, { id: 'b' }]} columns={[{ key: 'id', label: 'ID' }]} pageSize={1} /></MokshaProvider>);
  await fireEvent.press(screen.getByText(ar.nextPage!));
  expect(screen.getByText('b')).toBeTruthy();
  expect(screen.queryByText('a')).toBeNull();
  expect(screen.getByText('الصفحة 2 من 2')).toBeTruthy();
});

it('calculates native item lengths and offsets for variable-height lists', async () => {
  const { result } = await renderHook(() => useLayout({
    label: 'Rows', items: [{ id: '1', label: 'A' }, { id: '2', label: 'B' }],
    getRowHeight: (_, i) => i === 0 ? 40 : 65,
  }));
  expect(result.current.layout(1)).toEqual({ length: 65, offset: 40, index: 1 });
});
