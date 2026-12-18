'use client';

import { useEffect, useId } from 'react';
import { withStyles } from '../theme/withStyles.web';
import { useChoices, type ComboboxProps } from './Combobox.shared';

const css = `
.ds-combo{display:grid;gap:var(--ds-space-xs);min-width:0;color:var(--ds-color-text);font:var(--ds-font-size-md)/1.5 var(--ds-font-sans)}
.ds-combo label{font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold)}
.ds-combo input,.ds-combo [role=listbox]{border:1px solid var(--ds-color-border);border-radius:var(--ds-field-radius);color:inherit;background:var(--ds-color-background);min-width:0}
.ds-combo input{font:inherit;box-sizing:border-box;min-height:var(--ds-field-md-height);padding-inline:var(--ds-field-md-padding-x)}
.ds-combo input:focus{outline:2px solid var(--ds-color-primary);outline-offset:1px}
.ds-combo [role=listbox]{max-height:min(240px,40vh);overflow:auto;padding:var(--ds-space-xs)}
.ds-combo [role=option]{padding:var(--ds-space-sm) var(--ds-space-md);border-radius:var(--ds-radius-sm);cursor:pointer}
.ds-combo [role=option][data-active]{background:var(--ds-color-primary);color:var(--ds-color-text-on-primary)}
.ds-combo [aria-disabled=true]{opacity:var(--ds-opacity-disabled);cursor:not-allowed}
`;

/** Search a list by label or keyword, then choose with the keyboard or pointer. */
export function Combobox(props: ComboboxProps) {
  const id = useId();
  const { status, open, text, active, enabled, found, search, move, choose, value } = useChoices(props);
  const focused = open && active ? id + '-' + found.indexOf(active) : undefined;
  useEffect(() => {
    if (focused) document.getElementById(focused)?.scrollIntoView?.({ block: 'nearest' });
  }, [focused]);
  return withStyles('Combobox', css,
    <div className="ds-combo">
      <label htmlFor={id}>{props.label}</label>
      <input id={id} role="combobox" aria-autocomplete="list" autoComplete="off" aria-expanded={open}
        aria-controls={open ? id + '-list' : undefined} aria-activedescendant={focused}
        value={text} disabled={props.disabled} placeholder={props.placeholder} autoFocus={props.autoFocus}
        onFocus={() => search('')} onClick={() => { if (!open) search(''); }}
        onBlur={() => search(null)} onChange={event => search(event.target.value)} data-testid={props.testID}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          const key = event.key;
          if (open && enabled.length && (key === 'Home' || key === 'End')) {
            event.preventDefault();
            move(enabled[key === 'Home' ? 0 : enabled.length - 1]!.value);
          } else if (key === 'ArrowDown' || key === 'ArrowUp') {
            event.preventDefault();
            if (!open) search('');
            if (active && (open || key === 'ArrowUp')) {
              const next = (enabled.indexOf(active) + (key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length;
              move(enabled[next]!.value);
            }
          } else if (open && key === 'Enter') {
            event.preventDefault();
            if (active) choose(active);
          } else if (open && key === 'Escape') {
            search(null);
            if (!props.autoFocus) event.preventDefault();
          }
        }} />
      {open && <div id={id + '-list'} role="listbox" aria-busy={props.loading} aria-label={props.label}>
        {found.map((item, i) => <div key={item.value} id={id + '-' + i} role="option"
          aria-selected={value === item.value} aria-disabled={item.disabled} data-active={item === active || undefined}
          onMouseDown={event => event.preventDefault()} onMouseMove={() => { if (!item.disabled) move(item.value); }} onClick={() => choose(item)}>{item.label}</div>)}
      </div>}
      {open && !found.length && <div role="status">{status}</div>}
    </div>
  );
}
