'use client';

import { useMemo, useState } from 'react';
import { compareAmounts } from '../inputs/money';
import { useRegion } from '../locales/context';
import { useControllableState } from '../utils/useControllableState';

export interface DataColumn {
  key: string;
  label: string;
  sortable?: boolean;
  numeric?: boolean;
}
export type DataRow = { id: string } & Record<string, string | number>;
export interface TableSort { key: string; desc: boolean }
export interface DataTableProps {
  label: string;
  columns: readonly DataColumn[];
  rows: readonly DataRow[];
  emptyLabel?: string;
  /** Controlled sort. Pass an empty key for no sorting. */
  sort?: TableSort;
  onSort?: (key: string, descending: boolean) => void;
  /** Opt into pagination. Pages are one-based. */
  pageSize?: number;
  page?: number;
  onPageChange?: (page: number) => void;
  /** Server mode. Supply one pre-sorted page and the full record count. */
  totalRows?: number;
  testID?: string;
}

// Keep decimal-string amounts exact, including values beyond Number.MAX_SAFE_INTEGER.
function numericOrder(x: string | number | undefined, y: string | number | undefined) {
  const a = String(x), b = String(y);
  if (/^-?\d+(\.\d+)?$/.test(a) && /^-?\d+(\.\d+)?$/.test(b)) {
    if (a.startsWith('-') && b.startsWith('-')) return compareAmounts(b.slice(1), a.slice(1));
    if (!a.startsWith('-') && !b.startsWith('-')) return compareAmounts(a, b);
  }
  return Number(x) - Number(y);
}

/** Shared ordering and pagination for custom table renderers. */
export function useDataTable(props: DataTableProps) {
  const { columns, rows, onSort, pageSize, totalRows } = props;
  const { locale, messages } = useRegion();
  const [localSort, setSort] = useState<TableSort>({ key: '', desc: false });
  const sort = props.sort ?? localSort;
  const [requested, request] = useControllableState(props.page, 1, props.onPageChange);
  const remote = totalRows !== undefined;
  if (pageSize !== undefined && (!Number.isSafeInteger(pageSize) || pageSize < 1))
    throw new RangeError('pageSize must be a positive integer');
  if (remote && (!pageSize || !Number.isSafeInteger(totalRows) || totalRows < 0))
    throw new RangeError('Server pagination requires pageSize and a non-negative totalRows');
  const pages = pageSize ? Math.max(1, Math.ceil((totalRows ?? rows.length) / pageSize)) : 1;
  const page = Math.max(1, Math.min(Number.isSafeInteger(requested) ? requested : 1, pages));
  const ordered = useMemo(() => {
    const column = columns.find(c => c.key === sort.key && c.sortable);
    if (remote || !column) return rows;
    const compare = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }).compare;
    return [...rows].sort((a, b) => {
      const x = a[column.key], y = b[column.key];
      const order = column.numeric ? numericOrder(x, y) : compare(String(x ?? ''), String(y ?? ''));
      return sort.desc ? -order : order;
    });
  }, [columns, rows, sort, locale, remote]);
  const sorted = pageSize && !remote ? ordered.slice((page - 1) * pageSize, page * pageSize) : ordered;
  function go(next: number) {
    if (next !== page && Number.isSafeInteger(next) && next >= 1 && next <= pages) request(next);
  }
  function toggle(key: string) {
    const desc = key === sort.key && !sort.desc;
    if (!props.sort) setSort({ key, desc });
    onSort?.(key, desc);
    go(1);
  }
  const arrow = (key: string) => sort.key === key ? sort.desc ? ' ↓' : ' ↑' : ' ↕';
  const summary = (messages.pageOf ?? 'Page {x} of {y}').replace('{x}', page.toLocaleString(locale)).replace('{y}', pages.toLocaleString(locale));
  return { sorted, toggle, sort, arrow, page, pages, go, summary, messages };
}
