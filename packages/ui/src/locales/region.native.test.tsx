import { fireEvent, render, screen } from '@testing-library/react-native';
import { MokshaProvider, AutoForm } from '../index';
import { de } from './de';

it('uses the same localized raw value and validation on native', async () => {
  const submit = jest.fn();
  await render(<MokshaProvider locale="de-DE" currency="EUR" messages={de} colorScheme="system">
    <AutoForm fields={[{ type: 'amount', label: 'Preis', name: 'price', required: true }]} onSubmit={submit} />
  </MokshaProvider>);
  await fireEvent.press(screen.getByText(de.submit));
  expect(screen.getByText('Preis ist erforderlich')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Preis'), '1.250,05');
  await fireEvent.press(screen.getByText(de.submit));
  expect(submit).toHaveBeenCalledWith({ price: '1250.05' });
});
