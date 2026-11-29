/* Conversation (F16 R3): what it is about, message history, send a message or a photo. Payment warnings stay
   visible. States: default, closed. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { CHAT, THREADS } from '@/data/v5';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Card, IconButton, Row, T } from '@/ui/kit';
import { Bubble, Photo } from '@/ui/market';
import { PHOTOS } from '@/data/sample';
import { Screen } from '@/ui/screen';

export default function Thread() {
  const { c } = useTheme();
  const [state] = useScreenState('/message-thread', 'Conversation', ['default', 'closed']);
  const nav = useNav();
  const { toast } = useProto();
  const t = THREADS[0];
  const [msgs, setMsgs] = useState(CHAT);
  const [text, setText] = useState('');
  const send = () => { if (!text.trim()) return; haptic.tap(); setMsgs(m => [...m, { me: true, text: text.trim(), when: 'Now' }]); setText(''); };
  const closed = state === 'closed';

  return (
    <Screen keyboard footer={closed ? <T v="small" muted center>This conversation is closed because the order finished 30 days ago.</T> : (
      <Row gap={8}>
        <IconButton icon="camera" label="Send a photo" onPress={() => toast('Choose a photo')} />
        <View style={{ flex: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.card }}>
          <TextInput value={text} onChangeText={setText} placeholder="Write a message" placeholderTextColor={c.muted} onSubmitEditing={send} returnKeyType="send" accessibilityLabel="Message" style={{ fontFamily: fonts.body, fontSize: size.md, color: c.ink, minHeight: 46 }} />
        </View>
        <IconButton icon="chev" label="Send" onPress={send} color={c.primaryInk} />
      </Row>
    )}>
      <Stack.Screen options={{ title: t.who }} />
      <Card tone="sunken" onPress={() => nav.push('/buyer/order', 'pickup order')}>
        <Row gap={12}>
          <Photo src={PHOTOS.tomatoes} ratio={1} style={{ width: 44 }} />
          <View style={{ flex: 1 }}><T v="label">{t.about}</T><T v="xs" muted>{t.kind} · 20 kg · pickup tomorrow</T></View>
          <Icon name="chev" size={16} color={c.muted} />
        </Row>
      </Card>
      <T v="xs" muted center>Thursday 27 Nov</T>
      {msgs.map((m, i) => <Bubble key={i} who={m.me ? 'You' : t.who} text={m.text} me={m.me} />)}
      <Alert tone="warn" icon="shield">Pay only through OgaFarm. We will never ask you to pay into a personal account in chat.</Alert>
    </Screen>
  );
}
