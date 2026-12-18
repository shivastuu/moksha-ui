'use client';
import { useState } from 'react';
import { Text } from '@moksha-ui/core/Text';
import { TextField } from '@moksha-ui/core/TextField';
import { Button } from '@moksha-ui/core/Button';
import { OtpField } from '@moksha-ui/core/OtpField';
import { Stack } from '@moksha-ui/core/Stack';

// Demo only. Replace code generation, verification and session handling with your auth provider.
export default function Authentication() {
  const [email, edit] = useState('mina@example.com');
  const [step, go] = useState('email');
  const [code, enter] = useState('');
  const [error, warn] = useState('');
  const [demoCode, issue] = useState('381942');
  const reset = () => { go('email'); enter(''); warn(''); };
  return <Stack>
    <Text variant="title">{step === 'email' ? 'Welcome back' : step === 'code' ? 'Check your email' : 'Demo profile'}</Text>
    {step === 'email' ? <>
      <TextField label="Demo email" value={email} inputMode="email" onChangeText={edit} error={error || undefined} />
      <Button onPress={() => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return warn('Enter a valid email address');
        warn(''); go('code');
      }}>Continue</Button>
    </> : step === 'code' ? <>
      <Text>{email.trim()}</Text>
      <Text tone="muted">{'Use ' + demoCode + ' for this demo. No email was sent.'}</Text>
      <OtpField label="Verification code" value={code} onChangeText={enter} error={error || undefined} />
      <Button disabled={code.length !== 6} onPress={() => {
        if (code !== demoCode) return warn('The code does not match');
        enter(''); go('profile');
      }}>Verify code</Button>
      <Button variant="secondary" onPress={() => {
        issue(demoCode === '381942' ? '549031' : '381942'); enter(''); warn('');
      }}>Get a new demo code</Button>
      <Button variant="ghost" onPress={reset}>Change email</Button>
    </> : <>
      <Text>{email.trim()}</Text>
      <Text tone="muted">Verification complete. No live session was created.</Text>
      <Button onPress={reset}>Sign out</Button>
    </>}
  </Stack>;
}
