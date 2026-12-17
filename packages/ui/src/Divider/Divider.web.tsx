'use client';

import { withStyles } from '../theme/withStyles.web';
import { dividerCss } from './Divider.css';
import type { DividerProps } from './Divider.shared';

/** A hairline between content, optionally with a label in the middle */
export function Divider({ orientation = 'horizontal', label, testID }: DividerProps) {
  if (orientation === 'vertical') {
    return withStyles('Divider', dividerCss, <div className="ds-divider ds-divider--vertical" role="separator" aria-orientation="vertical" data-testid={testID} />);
  }
  if (label) {
    return withStyles('Divider', dividerCss,
      <div className="ds-divider ds-divider--labelled" role="separator" data-testid={testID}>
        <span>{label}</span>
      </div>
    );
  }
  return withStyles('Divider', dividerCss, <hr className="ds-divider" data-testid={testID} />);
}
