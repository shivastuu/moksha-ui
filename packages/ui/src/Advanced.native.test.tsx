import { fireEvent, render, screen } from '@testing-library/react-native';
import { Combobox, DataTable, DateRangePicker, VirtualizedList } from './index';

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
