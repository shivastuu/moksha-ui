'use client';

import { useRegion } from '../locales/context';
import { withStyles } from '../theme/withStyles.web';
import { slideCss } from './SlideToConfirm.css';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { CheckIcon } from '../Icon/CheckIcon.web';
import { ChevronIcon } from '../Icon/ChevronIcon.web';
import { Spinner } from '../Spinner/Spinner.web';
import { clampOffset, slide, type SlideState, type SlideToConfirmProps } from './SlideToConfirm.shared';

/**
 * Slide the knob to the end to confirm, like "Slide to pay". It fires only when released past 90%, so a slip
 * doesn't pay. Keyboard (Enter or Space) and screen readers confirm directly
 */
export function SlideToConfirm({ label, onConfirm, pendingLabel, doneLabel, disabled, testID }: SlideToConfirmProps) {
  const region = useRegion();
  pendingLabel ??= region.messages.processing;
  doneLabel ??= region.messages.done;
  const sign = region.direction === 'rtl' ? -1 : 1;
  const [state, setState] = useState<SlideState>('idle');
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const active = useRef<{ id: number; start: number } | null>(null);
  const travel = () => (track.current ? Math.max(0, track.current.clientWidth - slide.knob - slide.inset * 2) : 0);
  const ready = state === 'idle' && !disabled;

  const locked = useRef(false);
  const confirm = async () => {
    if (!ready || locked.current) {
      return;
    }
    setOffset(travel());
    locked.current = true;
    setState('pending');
    try {
      await onConfirm();
      setState('done');
    } catch {
      // Fail closed: back to the start, never "Done"
      setOffset(0);
      locked.current = false;
      setState('idle');
    }
  };

  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (!ready || active.current || event.button !== 0 || !travel()) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = { id: event.pointerId, start: event.clientX };
    setDragging(true);
  };
  const drag = (event: PointerEvent<HTMLSpanElement>) => {
    const pointer = active.current;
    if (pointer && pointer.id === event.pointerId) {
      setOffset(clampOffset(sign * (event.clientX - pointer.start), travel()));
    }
  };
  const cancel = (event: PointerEvent<HTMLSpanElement>) => {
    if (active.current?.id !== event.pointerId) return;
    active.current = null;
    setDragging(false);
    setOffset(0);
  };
  const release = (event: PointerEvent<HTMLSpanElement>) => {
    const pointer = active.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    cancel(event);
    const length = travel();
    if (length > 0 && sign * (event.clientX - pointer.start) >= length * slide.threshold) void confirm();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!event.repeat && !active.current && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      void confirm();
    }
  };
  // Screen readers activate with a click that has no pointer behind it (detail 0); mouse clicks must slide
  const onClick = (event: MouseEvent) => event.detail === 0 && void confirm();

  const text = state === 'done' ? doneLabel : state === 'pending' ? pendingLabel : label;
  const length = travel();
  return withStyles('SlideToConfirm', slideCss,
    <div
      dir={region.direction}
      ref={track}
      className="ds-slide"
      role="button"
      tabIndex={ready ? 0 : -1}
      aria-label={text}
      aria-disabled={!ready || undefined}
      aria-busy={state === 'pending' || undefined}
      data-state={state}
      data-dragging={dragging || undefined}
      onKeyDown={onKeyDown}
      onClick={onClick}
      data-testid={testID}
      style={{ '--ds-slide-offset': `${offset}px`, '--ds-slide-progress': length ? offset / length : 0 } as CSSProperties}
    >
      <span className="ds-slide__fill" aria-hidden="true" />
      <span className="ds-slide__label" aria-hidden="true">
        {text}
      </span>
      <span className="ds-slide__knob" aria-hidden="true" onPointerDown={grab} onPointerMove={drag} onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={cancel}>
        {state === 'done' ? (
          <CheckIcon />
        ) : state === 'pending' ? (
          <Spinner size="sm" tone="current" label={pendingLabel} />
        ) : (
          <span className="ds-slide__chevrons">
            <ChevronIcon direction={sign < 0 ? 'left' : 'right'} />
            <ChevronIcon direction={sign < 0 ? 'left' : 'right'} />
          </span>
        )}
      </span>
    </div>
  );
}
