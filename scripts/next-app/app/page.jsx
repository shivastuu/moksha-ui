import { Button } from '@moksha-ui/core/Button';
import { AmountField } from '@moksha-ui/core/AmountField';
export default function Page() {
  return <main><AmountField label="Total" defaultValue="20" /><Button>Review payment</Button></main>;
}
