import { baseMessages } from './base';

export const en = {
  ...baseMessages,
  noRecords: 'No records',
  noResults: 'No results',
  noItems: 'No items',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageOf: 'Page {x} of {y}',
  loading: 'Loading',
  loadFailed: 'Could not load results',
  ascending: 'Ascending',
  descending: 'Descending',
};
export type Messages = typeof baseMessages & Partial<typeof en>;
