'use client';

import { Combobox } from '../Combobox/Combobox.native';
import { Dialog } from '../Dialog/Dialog.native';
import type { CommandPaletteProps } from './CommandPalette.shared';

/** A searchable modal action menu. Bind a launcher or a keyboard shortcut in your app. */
export function CommandPalette({ open, onClose, title, label, commands, onCommand, emptyLabel, testID }: CommandPaletteProps) {
  return <Dialog open={open} onClose={onClose} title={title} testID={testID}>
    <Combobox autoFocus label={label} options={commands} emptyLabel={emptyLabel}
      onValueChange={value => { onClose(); onCommand(value); }} />
  </Dialog>;
}
