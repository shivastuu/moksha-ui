import { writeFileSync } from 'node:fs';

// Emit narrow platform barrels so Metro doesn't traverse the entire component library.
export const groups = {
  forms: ['Combobox', 'DateRangePicker', 'AutoForm', 'TextField', 'AmountField', 'PhoneField', 'AccountNumberField', 'OtpField', 'DatePicker', 'Select', 'Checkbox', 'SearchField', 'TextArea'],
  charts: ['Sparkline', 'ProgressRing', 'ProgressBar', 'StatCard'],
  hooks: ['useReducedMotion', 'useBreakpoint'],
  blocks: ['BankCard', 'Receipt', 'CardStack', 'TransactionRow', 'StatCard', 'PromoBanner', 'SlideToConfirm'],
  icons: ['CheckIcon', 'ChevronIcon', 'CopyIcon', 'SearchIcon'],
};

export function writeGroups(paths) {
  for (const [group, names] of Object.entries(groups)) {
    for (const ext of ['web', 'native']) {
      const lines = names.map(name => {
        const path = group === 'icons' ? 'Icon/' + name + '.' + ext
          : paths['./' + name][ext === 'native' ? 'react-native' : 'default'].slice('./lib/module/'.length, -3);
        return "export { " + name + " } from './" + path + ".js';";
      });
      if (group === 'hooks') lines.push(
        "export { useChoices as useCombobox } from './Combobox/Combobox.shared.js';",
        "export { useAsyncOptions } from './Combobox/useAsyncOptions.js';",
        "export { useDataTable } from './DataTable/DataTable.shared.js';",
        "export { useRange as useDateRange } from './DateRangePicker/DateRangePicker.shared.js';",
        "export { breakpoints } from './utils/breakpoint.js';",
        "export { useRegion } from './locales/context.js';",
        "export { useTheme } from './theme/context.js';",
        "export { useSnackbar } from './Snackbar/Snackbar.shared.js';"
      );
      if (group === 'forms') lines.push("export { defineFields, validateForm } from './AutoForm/validation.js';");
      const source = lines.join('\n') + '\n';
      writeFileSync('lib/module/' + group + '.' + ext + '.js', source);
      writeFileSync('lib/typescript/src/' + group + '.' + ext + '.d.ts', source);
    }
  }
}
