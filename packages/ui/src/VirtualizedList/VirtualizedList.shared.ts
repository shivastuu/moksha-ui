import type { ReactNode } from 'react';

export interface VirtualItem { id: string; label: string }
export interface VirtualizedListProps<T extends VirtualItem = VirtualItem> {
  label: string;
  items: readonly T[];
  /** Fixed viewport height. */
  height?: number;
  /** Fixed height per row, including borders. */
  rowHeight?: number;
  renderItem?: (item: T, index: number) => ReactNode;
  emptyLabel?: string;
  testID?: string;
}
export function dimensions(height = 240, rowHeight = 48) {
  if (![height, rowHeight].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('List dimensions must be positive');
  return { height, rowHeight };
}
