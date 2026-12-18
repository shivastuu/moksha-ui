'use client';

import { withStyles } from '../theme/withStyles.web';
import { type DataTableProps, useDataTable } from './DataTable.shared';

const css = `
.ds-table{overflow:auto;max-width:100%;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-md);font:var(--ds-font-size-sm)/1.5 var(--ds-font-sans);color:var(--ds-color-text)}
.ds-table table{width:100%;border-collapse:collapse}
.ds-table :is(th,td){text-align:start;white-space:nowrap;padding:var(--ds-space-md)}
.ds-table td{border-top:1px solid var(--ds-color-border)}
.ds-table [data-number]{text-align:end;font-variant-numeric:tabular-nums}
.ds-table th{background:var(--ds-color-surface);font-weight:var(--ds-font-weight-semibold)}
.ds-table button{color:inherit;background:none;border:0;padding:0;cursor:pointer;font:inherit}
.ds-table__pages{position:sticky;inset-inline-start:0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px;border-top:1px solid var(--ds-color-border)}
.ds-table__pages button{min-height:44px;text-decoration:underline}
.ds-table__pages button:disabled{opacity:var(--ds-opacity-disabled);cursor:default;text-decoration:none}
`;

/** Sortable columns with locale-aware text ordering and horizontal scrolling. */
export function DataTable(props: DataTableProps) {
  const { sorted, sort, toggle, arrow, page, pages, summary, go, messages } = useDataTable(props);
  return withStyles('DataTable', css,
    <div className="ds-table" tabIndex={0} role="region" aria-label={props.label} data-testid={props.testID}>
      <table aria-label={props.label}>
        <thead><tr>{props.columns.map(c => (
          <th key={c.key} scope="col" data-number={c.numeric || undefined}
            aria-sort={sort.key === c.key ? sort.desc ? 'descending' : 'ascending' : undefined}>
            {c.sortable ? <button type="button" onClick={() => toggle(c.key)}>{c.label}<span aria-hidden="true">{arrow(c.key)}</span></button> : c.label}
          </th>
        ))}</tr></thead>
        <tbody>
          {sorted.map(row => <tr key={row.id}>{props.columns.map(c =>
            <td key={c.key} data-number={c.numeric || undefined}>{row[c.key]}</td>)}</tr>)}
          {!sorted.length && <tr><td colSpan={props.columns.length}>{props.emptyLabel ?? (messages.noRecords ?? 'No records')}</td></tr>}
        </tbody>
      </table>
      {pages > 1 && <div className="ds-table__pages">
        <button type="button" disabled={page === 1} onClick={() => go(page - 1)}>{(messages.previousPage ?? 'Previous page')}</button>
        <span role="status">{summary}</span>
        <button type="button" disabled={page === pages} onClick={() => go(page + 1)}>{(messages.nextPage ?? 'Next page')}</button>
      </div>}
    </div>
  );
}
