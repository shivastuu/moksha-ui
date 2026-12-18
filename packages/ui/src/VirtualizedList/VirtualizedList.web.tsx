'use client';

import { useState } from 'react';
import { dimensions, type VirtualItem, type VirtualizedListProps } from './VirtualizedList.shared';

/** A keyboard-scrollable window over fixed-height rows. Only visible rows and a small buffer mount. */
export function VirtualizedList<T extends VirtualItem>(props: VirtualizedListProps<T>) {
  const { items, renderItem } = props;
  const { height, rowHeight } = dimensions(props.height, props.rowHeight);
  const [offset, setOffset] = useState(0);
  const total = items.length * rowHeight;
  const top = Math.min(offset, Math.max(0, total - height));
  const start = Math.max(0, Math.floor(top / rowHeight) - 3);
  const end = Math.ceil((top + height) / rowHeight) + 3;
  return (
    <div role="list" aria-label={props.label} data-testid={props.testID} tabIndex={0}
      style={{ height, overflowY: 'auto', color: 'var(--ds-color-text)', fontFamily: 'var(--ds-font-sans)' }}
      onScroll={event => setOffset(event.currentTarget.scrollTop)}>
      {!items.length && <div role="listitem">{props.emptyLabel ?? 'No items'}</div>}
      <div role="presentation" style={{ height: total, position: 'relative' }}>
        {items.slice(start, end).map((item, i) =>
          <div key={item.id} role="listitem" aria-setsize={items.length} aria-posinset={start + i + 1}
            style={{ position: 'absolute', top: (start + i) * rowHeight, width: '100%', display: 'flex', alignItems: 'center',
              height: rowHeight, boxSizing: 'border-box', borderBottom: '1px solid var(--ds-color-border)' }}>
            {renderItem ? renderItem(item, start + i) : <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>}
          </div>)}
      </div>
    </div>
  );
}
