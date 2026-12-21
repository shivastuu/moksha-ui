'use client';

import { withStyles } from '../theme/withStyles.web';
import { paginationCss } from './Pagination.css';
import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronIcon } from '../Icon/ChevronIcon.web';
import { useControllableState } from '../utils/useControllableState';
import { visiblePages, type PaginationProps } from './Pagination.shared';

/** Previous, numbered pages with ellipses, next. The current page is a filled pill that pops in */
export function Pagination({ page, defaultPage = 1, onPageChange, pageCount, accessibilityLabel = 'Pagination', testID }: PaginationProps) {
  const [current, setCurrent] = useControllableState(page, defaultPage, onPageChange);
  const nav = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = nav.current;
    if (!element) return;
    // ResizeObserver can deliver the initial width after the first frame.
    setWidth(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [pageCount]);

  if (pageCount < 1) {
    return null;
  }
  const go = (next: number) => next !== current && setCurrent(next);
  return withStyles('Pagination', paginationCss,
    <nav ref={nav} className="ds-pagination" aria-label={accessibilityLabel} data-testid={testID}>
      <ul className="ds-pagination__list">
        <li>
          <button type="button" className="ds-pagination__item ds-press ds-press--object" aria-label="Previous page" disabled={current <= 1} onClick={() => go(current - 1)}>
            <ChevronIcon direction="start" className="ds-pagination__arrow" />
          </button>
        </li>
        {visiblePages(current, pageCount, width).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                className="ds-pagination__item ds-press ds-press--object"
                aria-label={`Page ${item}`}
                aria-current={item === current ? 'page' : undefined}
                onClick={() => go(item)}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className="ds-pagination__gap" aria-hidden="true">
              …
            </li>
          )
        )}
        <li>
          <button type="button" className="ds-pagination__item ds-press ds-press--object" aria-label="Next page" disabled={current >= pageCount} onClick={() => go(current + 1)}>
            <ChevronIcon direction="end" className="ds-pagination__arrow" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
