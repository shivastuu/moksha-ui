'use client';
import { useState } from 'react';
import { AutoForm } from '@moksha-ui/core/AutoForm';
import { Text } from '@moksha-ui/core/Text';

export default function LoginMfa() {
  const [step, setStep] = useState(0);
  // Replace each callback with server-side authentication before using real credentials.
  if (step === 0) return <AutoForm key="login" submitLabel="Preview verification"
    fields={[{ type: 'email', label: 'Demo email', name: 'email', required: true },
      { type: 'password', label: 'Demo password', name: 'password', required: true }]}
    onSubmit={() => setStep(1)} />;
  if (step === 1) return <AutoForm key="code" fields={[{ type: 'otp', label: 'Demo code', name: 'otp', required: true }]}
    onSubmit={() => setStep(2)} />;
  return <Text>Preview complete. No session was created.</Text>;
}
