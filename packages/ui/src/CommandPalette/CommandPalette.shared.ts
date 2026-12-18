import type { ComboOption } from '../Combobox/Combobox.shared';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  title: string;
  label: string;
  commands: readonly ComboOption[];
  onCommand: (value: string) => void;
  emptyLabel?: string;
  testID?: string;
}
