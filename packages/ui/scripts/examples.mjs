// JSON examples are shared by the inspector, CLI and MCP. No user code is evaluated.
const options = [{ label: 'Monthly', value: 'month' }, { label: 'Yearly', value: 'year' }];
const overlay = { title: 'Review details', open: true, onClose: '$close', children: 'Confirm your selection' };
const anchor = { accessibilityLabel: 'Actions', open: true, onClose: '$close', anchor: '$anchor' };
const progress = { label: 'Profile complete', value: 72 };
const people = [{ name: 'Mina Park' }, { name: 'Alex Morgan' }];
const wrapping = { children: '$text' };

export const examples = {
  DataTable: { label: 'Accounts', pageSize: 2, columns: [{ key: 'name', label: 'Account', sortable: true }, { key: 'total', label: 'Orders', numeric: true, sortable: true }],
    rows: [{ id: '1', name: 'Aster', total: 12 }, { id: '2', name: 'Orbit', total: 4 }, { id: '3', name: 'Vale', total: 18 }] },
  VirtualizedList: { label: 'Transfers', height: 192, items: Array.from({ length: 60 }, (_, i) => ({ id: String(i), label: 'Transfer #' + (401 + i) })) },
  Combobox: { label: 'City', placeholder: 'Find a city', options: ['Bengaluru', 'Berlin', 'London', 'Tokyo'].map(label => ({ label, value: label })) },
  DateRangePicker: { startLabel: 'From', endLabel: 'Until', defaultValue: { start: '2026-05-18', end: '2026-05-25' } },
  CommandPalette: { title: 'Quick actions', label: 'Search actions', open: true, onClose: '$close', onCommand: '$action',
    commands: [{ label: 'Send money', value: 'send', keywords: 'pay transfer' }, { label: 'View statement', value: 'statement' }] },
  Button: { children: 'Continue', variant: 'primary', disabled: false, onPress: '$action' },
  Text: { children: 'Welcome back', variant: 'heading' },
  IconButton: { icon: '$icon', accessibilityLabel: 'Add account', onPress: '$action' },
  Surface: wrapping, Motion: wrapping, Stagger: wrapping, Stack: wrapping, ListGroup: wrapping,
  ThemeProvider: wrapping, MokshaProvider: { ...wrapping, locale: 'en-US', currency: 'USD' }, SnackbarProvider: wrapping,
  Snackbar: { message: 'Transfer complete' },
  TextField: { label: 'Name', placeholder: 'Your full name' }, AccountNumberField: { label: 'Account number' },
  AmountField: { label: 'Total', defaultValue: '1280' }, PhoneField: { label: 'Phone number' },
  SearchField: { label: 'Search', placeholder: 'Search merchants' }, OtpField: { label: 'Verification code' },
  AutoForm: { fields: [{ type: 'email', name: 'email', label: 'Work email', required: true }], onSubmit: '$action' },
  Banner: { children: 'Your statement is ready' }, PromoBanner: { title: 'Save on your next trip' },
  BankCard: { last4: '4821', holder: 'Alex Morgan', expiry: '08/30' },
  Divider: {}, Spinner: { label: 'Loading' }, Skeleton: { height: 42 }, Badge: { count: 3, label: '3 unread messages' },
  Tag: { children: 'Paid', tone: 'success' }, Chip: { label: 'Travel' }, Avatar: people[0], AvatarGroup: { people },
  ProgressBar: progress, ProgressRing: progress, Link: { children: 'View details', onPress: '$action' },
  Checkbox: { label: 'Remember this device' }, Switch: { accessibilityLabel: 'Notifications' },
  RadioGroup: { label: 'Billing period', options }, SegmentedControl: { accessibilityLabel: 'Period', options },
  Tabs: { accessibilityLabel: 'Plans', items: options.map(item => ({ ...item, content: '$text' })) },
  ListItem: { title: 'Savings', description: 'Personal account' },
  Accordion: { items: [{ title: 'How does it work?', value: 'faq', content: '$text' }] },
  DetailRow: { label: 'Reference', value: 'TX4832' }, StatCard: { label: 'Active users', value: '1,250', change: '8%', trend: 'up' },
  EmptyState: { title: 'No transactions yet' }, TransactionRow: { name: 'Metro', amount: 12, direction: 'debit', time: '12:30' },
  StepIndicator: { steps: ['Account', 'Review', 'Done'], current: 1 },
  Timeline: { items: [{ title: 'Submitted', status: 'complete' }, { title: 'Review', status: 'current' }] },
  ResendTimer: { onResend: '$action' }, CopyField: { label: 'Order ID', value: 'TX4832' },
  SuccessCheck: {}, PinPad: { label: 'Enter PIN' }, NumberStepper: { label: 'Quantity' },
  TextArea: { label: 'Notes' }, Pagination: { pageCount: 6 }, Breadcrumbs: { items: [{ label: 'Home', onPress: '$action' }, { label: 'Orders' }] },
  AppBar: { title: 'Wallet' }, TabBar: { items: options.map(o => ({ ...o, icon: '$tabIcon' })) }, Slider: { label: 'Monthly limit', defaultValue: 40 },
  SlideToConfirm: { label: 'Slide to confirm', onConfirm: '$action' },
  Sparkline: { data: [8, 14, 10, 22, 16, 28], accessibilityLabel: 'Weekly sales rose from 8 to 28' },
  Receipt: { status: 'success', amount: 95, title: 'Paid to Mina', details: [{ label: 'Reference', value: 'TX4832' }] },
  Popover: { ...anchor, children: '$text' }, Menu: { ...anchor, items: [{ label: 'Save', onSelect: '$action' }] },
  Tooltip: { label: 'Learn more', children: '$button' }, Select: { label: 'Plan', options },
  Sidebar: { sections: [{ items: options }] }, CardStack: { cards: people.map(({ name }) => ({ key: name, label: name, card: '$card' })) },
  DatePicker: { label: 'Start date', defaultValue: '2026-05-18' }, FileUpload: { label: 'Invoice' },
  RollingAmount: { value: 1290.5 }, BottomSheet: overlay, Dialog: overlay, Drawer: overlay,
};

export function exampleSource(name, props) {
  const json = JSON.stringify(props, null, 2);
  const parts = { $tabIcon: '() => <Text>◆</Text>', $text: '<Text>Account details</Text>', $icon: '<Text>+</Text>', $button: '<Button>Help</Button>',
    $card: '<BankCard holder="Alex Morgan" expiry="08/30" last4="4821" />', $action: '() => {}', $close: '() => setOpen(false)', $anchor: 'anchor' };
  const imports = new Set([name]);
  let code = json.replace(/"\$(text|tabIcon|icon|button|card|action|close|anchor)"/g, token => {
    const expression = parts[JSON.parse(token)];
    if (expression.includes('<Text>')) imports.add('Text');
    if (expression.startsWith('<')) imports.add(expression.match(/^<(\w+)/)[1]);
    return expression;
  });
  const overlay = props.onClose === '$close';
  if (overlay) {
    code = code.replace('"open": true', '"open": open');
    imports.add('Button');
  }
  const lines = ["'use client';"];
  if (overlay) lines.push("import { useState" + (props.anchor ? ', useRef' : '') + " } from 'react';");
  for (const component of imports) lines.push("import { " + component + " } from '@moksha-ui/core/" + component + "';");
  lines.push('', 'export default function ' + name + 'Example() {');
  if (overlay) lines.push('  const [open, setOpen] = useState(false);');
  if (props.anchor) lines.push('  const anchor = useRef(null);');
  lines.push('  return (', '    <>');
  if (overlay) {
    const trigger = '<Button onPress={() => setOpen(true)}>Open</Button>';
    lines.push('      ' + (props.anchor ? '<div ref={anchor}>' + trigger + '</div>' : trigger));
  }
  lines.push('      <' + name + ' {...' + code.replaceAll('\n', '\n      ') + '} />', '    </>', '  );', '}', '');
  return lines.join('\n');
}
