'use client';
import { Stack } from '@moksha-ui/core/Stack';
import { StatCard } from '@moksha-ui/core/StatCard';
import { Sparkline } from '@moksha-ui/core/Sparkline';
import { SegmentedControl } from '@moksha-ui/core/SegmentedControl';
import { useState } from 'react';

export default function Dashboard() {
  const [period, setPeriod] = useState('week');
  const data = period === 'week' ? [24, 32, 40, 29, 44, 56, 65] : [164, 197, 186, 221];
  const value = String(data[data.length - 1]);
  return <Stack>
    <SegmentedControl options={[{ label: 'Week', value: 'week' }, { label: 'Month', value: 'month' }]}
      accessibilityLabel="Period" value={period} onValueChange={setPeriod} />
    <StatCard label="New subscriptions" value={value} caption={'This ' + period} />
    <Sparkline data={data} accessibilityLabel={'Subscriptions rose from ' + data[0] + ' to ' + value} />
  </Stack>;
}
