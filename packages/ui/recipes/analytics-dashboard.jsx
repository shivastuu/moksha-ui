'use client';
import { useState } from 'react';
import { Stack } from '@moksha-ui/core/Stack';
import { StatCard } from '@moksha-ui/core/StatCard';
import { Sparkline } from '@moksha-ui/core/Sparkline';
import { DataTable } from '@moksha-ui/core/DataTable';
import { SegmentedControl } from '@moksha-ui/core/SegmentedControl';
import { SearchField } from '@moksha-ui/core/SearchField';
import { DetailRow } from '@moksha-ui/core/DetailRow';
import { Button } from '@moksha-ui/core/Button';

const sources = [
  { id: 'web', channel: 'Website', orders: [9, 18, 12, 15, 8, 24, 20], month: [80, 92, 98, 106] },
  { id: 'app', channel: 'Mobile app', orders: [6, 8, 4, 8, 15, 8, 11], month: [44, 55, 41, 60] },
  { id: 'retail', channel: 'Retail', orders: [2, 4, 6, 1, 4, 5, 8], month: [21, 19, 32, 30] },
];

export default function Dashboard() {
  const [period, change] = useState('week');
  const [query, search] = useState('');
  const [details, show] = useState(false);
  const series = sources.filter(s => s.channel.toLowerCase().includes(query.trim().toLowerCase()))
    .map(s => ({ ...s, data: period === 'week' ? s.orders : s.month }));
  const data = Array.from({ length: period === 'week' ? 7 : 4 }, (_, i) => series.reduce((n, s) => n + (s.data[i] ?? 0), 0));
  const rows = series.map(s => ({ id: s.id, channel: s.channel, total: s.data.reduce((a, b) => a + b, 0) }));
  return <Stack>
    <SegmentedControl accessibilityLabel="Reporting period" value={period} onValueChange={change}
      options={[{ label: '7 days', value: 'week' }, { label: '4 weeks', value: 'month' }]} />
    <StatCard label="Orders" value={String(data.reduce((a, b) => a + b, 0))} caption={rows.length + ' channels selected'} />
    {!!rows.length && <Sparkline data={data} accessibilityLabel={'Orders by period ' + data.join(', ')} />}
    <SearchField label="Filter channels" value={query} onChangeText={search} />
    <DataTable label="Orders by channel" columns={[{ key: 'channel', label: 'Channel', sortable: true },
      { key: 'total', label: 'Orders', numeric: true, sortable: true }]} rows={rows} emptyLabel="No matching channels" />
    <Button variant="secondary" onPress={() => show(!details)}>{details ? 'Hide breakdown' : 'Show breakdown'}</Button>
    {details && data.map((n, i) => <DetailRow key={i} label={(period === 'week' ? 'Day ' : 'Week ') + (i + 1)} value={String(n)} />)}
  </Stack>;
}
