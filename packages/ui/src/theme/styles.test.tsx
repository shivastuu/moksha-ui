import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Checkbox, Divider, ListItem, RadioGroup, Switch, ThemeProvider } from '../index';

// SSR starts with an empty document each time. A different story cannot supply a missing style.
it.each([
  ['unlabelled switch', <Switch accessibilityLabel="Alerts" />, '.ds-switch{'],
  ['vertical divider', <Divider orientation="vertical" />, '.ds-divider--vertical{'],
  ['labelled divider', <Divider label="or" />, '.ds-divider--labelled{'],
  ['static list item', <ListItem title="Account" />, '.ds-list-item{'],
  ['checkbox', <Checkbox label="Terms" />, '.ds-control-row{'],
  ['radio group', <RadioGroup label="Mode" options={[{ label: 'On', value: 'on' }]} />, '.ds-control-row__label{'],
] as const)('includes standalone styles for %s', (_name, element, selector) => {
  const html = renderToString(<ThemeProvider>{element}</ThemeProvider>);
  expect(html).toContain(selector);
  expect(html).not.toContain('.ds-bank-card{');
});
