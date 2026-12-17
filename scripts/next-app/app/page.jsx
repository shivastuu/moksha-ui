import { validateForm } from '@moksha-ui/core/forms';
import { Button } from '@moksha-ui/core/Button';
import { AmountField } from '@moksha-ui/core/AmountField';
export default function Page() {
  const errors = validateForm([{ type: 'amount', name: 'total', label: 'Total', max: '9007199254740993.00' }],
    { total: '9007199254740993.01' });
  if (!errors.total) throw new Error('Server validation lost precision');
  return <main><AmountField label="Total" defaultValue="20" /><Button>Review payment</Button></main>;
}
