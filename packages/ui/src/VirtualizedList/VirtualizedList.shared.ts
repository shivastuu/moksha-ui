import { useMemo, type ReactNode } from 'react';

export interface VirtualItem { id: string; label: string }
export interface VirtualizedListProps<T extends VirtualItem = VirtualItem> {
  label: string;
  items: readonly T[];
  /** Fixed viewport height. */
  height?: number;
  /** Fixed height per row, including borders. */
  rowHeight?: number;
  /** Optional deterministic height for each item. Keep this function stable between renders. */
  getRowHeight?: (item: T, index: number) => number;
  renderItem?: (item: T, index: number) => ReactNode;
  emptyLabel?: string;
  testID?: string;
}
export function dimensions(height = 240, rowHeight = 48) {
  if (![height, rowHeight].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('List dimensions must be positive');
  return { height, rowHeight };
}

// Fixed rows keep O(1) lookup and storage. Variable rows use a prefix sum and binary search.
export function useLayout<T extends VirtualItem>(props: VirtualizedListProps<T>) {
  const { items, getRowHeight } = props;
  const { height, rowHeight } = dimensions(props.height, props.rowHeight);
  const offsets = useMemo(() => {
    if (!getRowHeight) return;
    const values = [0];
    items.forEach((item, index) => {
      const length = getRowHeight(item, index);
      if (!Number.isFinite(length) || length <= 0) throw new RangeError('Row heights must be positive');
      values.push(values[index]! + length);
    });
    return values;
  }, [items, getRowHeight]);
  const offset = (i: number) => offsets ? offsets[i]! : i * rowHeight;
  function indexAt(y: number) {
    if (!offsets) return Math.floor(y / rowHeight);
    let lo = 0, hi = items.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi + 1) / 2);
      if (offset(mid) > y) hi = mid - 1;
      else lo = mid;
    }
    return lo;
  }
  const layout = (index: number) => ({ index, offset: offset(index), length: offset(index + 1) - offset(index) });
  return { height, layout, total: offset(items.length), indexAt };
}
