'use client';
import { useState } from 'react';
import { Stack } from '@moksha-ui/core/Stack';
import { Text } from '@moksha-ui/core/Text';
import { TextArea } from '@moksha-ui/core/TextArea';
import { Button } from '@moksha-ui/core/Button';

export default function Chat() {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState(['Assistant · What would you like to explore?']);
  return <Stack>
    {messages.map((message, i) => <Text key={i}>{message}</Text>)}
    <TextArea label="Message" value={draft} onChangeText={setDraft} />
    <Button disabled={!draft.trim()} onPress={() => {
      setMessages([...messages, 'You · ' + draft.trim(), 'Assistant · Demo only. Connect your server to receive replies.']);
      setDraft('');
    }}>Send</Button>
  </Stack>;
}
