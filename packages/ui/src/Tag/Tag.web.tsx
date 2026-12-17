'use client';

import { withStyles } from '../theme/withStyles.web';
import { tagCss } from './Tag.css';
import type { TagProps } from './Tag.shared';

/** A small bordered status pill, like "Paid", "KYC pending" or "Blocked" */
export function Tag({ children, tone = 'neutral', dot, icon, size = 'md', testID }: TagProps) {
  return withStyles('Tag', tagCss,
    <span className={`ds-tag ds-tag--${tone} ds-tag--${size}`} data-testid={testID}>
      {icon ?? (dot && <span className="ds-tag__dot" aria-hidden="true" />)}
      {children}
    </span>
  );
}
