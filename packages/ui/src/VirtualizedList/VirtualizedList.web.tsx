'use client';

import { useState } from 'react';
import { useRegion } from '../locales/context';
import { useLayout, type VirtualItem, type VirtualizedListProps } from './VirtualizedList.shared';

/** A keyboard-scrollable window over fixed or variable rows. Only visible rows and a small buffer mount. */
export function VirtualizedList<T extends VirtualItem>(props: VirtualizedListProps<T>) {
  const { items, renderItem } = props;
  const { messages } = useRegion();
  const { height, layout, total, indexAt } = useLayout(props);
  const [offset, setOffset] = useState(0);
  const top = Math.min(offset, Math.max(0, total - height));
  const start = Math.max(0, indexAt(top) - 3);
  const end = indexAt(top + height) + 4;
  return (
    <div role="list" aria-label={props.label} data-testid={props.testID} tabIndex={0}
      style={{ height, overflowY: 'auto', color: 'var(--ds-color-text)', fontFamily: 'var(--ds-font-sans)' }}
      onScroll={event => setOffset(event.currentTarget.scrollTop)}>
      {!items.length && <div role="listitem">{props.emptyLabel ?? (messages.noItems ?? 'No items')}</div>}
      <div role="presentation" style={{ height: total, position: 'relative' }}>
        {items.slice(start, end).map((item, i) =>
          <div key={item.id} role="listitem" aria-setsize={items.length} aria-posinset={start + i + 1}
            style={{ position: 'absolute', top: layout(start + i).offset, width: '100%', display: 'flex', alignItems: 'center',
              height: layout(start + i).length, boxSizing: 'border-box', borderBottom: '1px solid var(--ds-color-border)' }}>
            {renderItem ? renderItem(item, start + i) : <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>}
          </div>)}
      </div>
    </div>
  );
}
