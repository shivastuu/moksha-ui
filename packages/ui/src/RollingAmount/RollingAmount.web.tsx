'use client';

import { useRegion } from '../locales/context';
import { withStyles } from '../theme/withStyles.web';
import { rollingAmountCss } from './RollingAmount.css';
import type { CSSProperties } from 'react';
import { amountText, hiddenRow, reels, type RollingAmountProps } from './RollingAmount.shared';

/** An amount whose digits roll into place like a mechanical counter, and roll away into dots to hide the balance */
export function RollingAmount(props: RollingAmountProps) {
  const region = useRegion();
  props = { ...props, locale: props.locale ?? region.locale, currencyCode: props.currencyCode ?? region.currency, hiddenLabel: props.hiddenLabel ?? region.messages.hidden };
  const { hidden, size = 'lg', rollOnMount = true, testID } = props;
  const { prefix, suffix, grouped, spoken, digits, decimal, reelDigits } = amountText(props);

  return withStyles('RollingAmount', rollingAmountCss,
    <span
      className={`ds-amount ds-amount--${size}`}
      data-hidden={hidden || undefined}
      data-roll={rollOnMount || undefined}
      data-testid={testID}
    >
      <span className="ds-visually-hidden">{spoken}</span>
      <span dir="ltr" className="ds-amount__visual" aria-hidden="true">
        <span className="ds-amount__currency">
          {prefix}
        </span>
        <span className="ds-amount__digits">
          {reels(grouped, decimal, digits).map(({ char, place, digit, fraction }) =>
            digit === null ? (
              <span key={place} className={fraction ? 'ds-amount__mark ds-amount__fraction' : 'ds-amount__mark'}>
                {char}
              </span>
            ) : (
              <span key={place} className={fraction ? 'ds-amount__digit ds-amount__fraction' : 'ds-amount__digit'}>
                <span
                  className="ds-amount__reel"
                  style={{ '--ds-row': hidden ? hiddenRow : digit, '--ds-place': place } as CSSProperties}
                >
                  {reelDigits.map((reelDigit) => (
                    <span key={reelDigit}>{reelDigit}</span>
                  ))}
                </span>
              </span>
            )
          )}
        </span>
        {suffix && <span className="ds-amount__currency">{suffix}</span>}
      </span>
    </span>
  );
}
