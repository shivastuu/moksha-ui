import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './main';

const container = document.getElementById('root')!;
const params = new URLSearchParams(location.search);
if (params.has('studio')) {
  const root = createRoot(container);
  root.render(<p role="status">Loading component studio…</p>);
  import('./Studio').then(({ Studio }) => root.render(<Studio initial={params.get('studio')!} />));
} else if (container.hasChildNodes()) {
  hydrateRoot(container, <App />);
} else {
  createRoot(container).render(<App />);
}
