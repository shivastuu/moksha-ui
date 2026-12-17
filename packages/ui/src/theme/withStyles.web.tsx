import type { ReactNode } from 'react';

/** React 19 hoists and deduplicates this resource for both SSR and client rendering. */
export function withStyles(name: string, css: string, content: ReactNode) {
  return (
    <>
      <style href={'moksha-ui-' + name} precedence="default">{css}</style>
      {content}
    </>
  );
}
