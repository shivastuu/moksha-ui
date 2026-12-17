// Shared by Switch, Checkbox and RadioGroup: a label and optional description beside a control
export const rowCss = `
.ds-control-row{display:flex;align-items:center;justify-content:space-between;gap:var(--ds-space-lg);font-family:var(--ds-font-sans);cursor:pointer}
.ds-control-row[data-disabled]{opacity:var(--ds-opacity-disabled);cursor:not-allowed}
.ds-control-row__text{display:grid;gap:2px;min-width:0}
.ds-control-row__label{font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-md);color:var(--ds-color-text)}
.ds-control-row__description{font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-sm);color:var(--ds-color-text-muted)}`;
