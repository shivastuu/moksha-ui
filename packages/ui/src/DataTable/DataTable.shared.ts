import { useMemo, useState } from 'react';
import { useRegion } from '../locales/context';

export interface DataColumn {
  key: string;
  label: string;
  sortable?: boolean;
  numeric?: boolean;
}
export type DataRow = { id: string } & Record<string, string | number>;
export interface DataTableProps {
  label: string;
  columns: readonly DataColumn[];
  rows: readonly DataRow[];
  emptyLabel?: string;
  onSort?: (key: string, descending: boolean) => void;
  testID?: string;
}

export function useTable({ columns, rows, onSort }: DataTableProps) {
  const { locale } = useRegion();
  const [sort, setSort] = useState({ key: '', desc: false });
  const sorted = useMemo(() => {
    const column = columns.find(c => c.key === sort.key && c.sortable);
    if (!column) return rows;
    const compare = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }).compare;
    return [...rows].sort((a, b) => {
      const x = a[column.key], y = b[column.key];
      const order = column.numeric ? Number(x) - Number(y) : compare(String(x ?? ''), String(y ?? ''));
      return sort.desc ? -order : order;
    });
  }, [columns, rows, sort, locale]);
  const toggle = (key: string) => {
    const desc = key === sort.key && !sort.desc;
    setSort({ key, desc });
    onSort?.(key, desc);
  };
  const arrow = (key: string) => sort.key === key ? sort.desc ? ' ↓' : ' ↑' : ' ↕';
  return { sorted, toggle, sort, arrow };
}
