/* Account restricted (Terms §17, Acceptable use §9): the reason, what still works, and an appeal.
   States: suspended, appeal sent. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from '@/ui/Icon';
import { Alert, Button, Card, Empty, Field, Kv, Rise, Row, Status, T, TextLink } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function Suspended() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/suspended', 'Account restricted', ['suspended', 'appeal sent']);
  const nav = useNav();
  const { toast } = useProto();
  const [why, setWhy] = useState('');
  const [files, setFiles] = useState(0);
  const sent = state === 'appeal sent';

  return (
    <Screen keyboard footer={sent ? <Button title="Contact support" variant="secondary" icon="chat" onPress={() => nav.push('/message-thread', 'default')} />
      : <Button title="Send appeal" disabled={why.trim().length < 10} onPress={() => { haptic.success(); setState('appeal sent'); }} />}>
      <Stack.Screen options={{ title: 'Account restricted' }} />
      <Rise><Empty icon="lock" tone="danger" title="Your selling is paused">Your storefront and listings are hidden while we review a safety report.</Empty></Rise>
      <Rise i={1}>
        <Card>
          <Row between><T v="h3">Why</T><Status s={sent ? 'Appeal sent' : 'Suspended'} /></Row>
          <Kv rows={[['Reason', 'Unregistered product listed'], ['Listing', 'Weed killer, 1 L (no NAFDAC number)'], ['Policy', 'Product safety §5'], ['Since', '30 Nov 2026, 4:10 pm'], ['Case', 'SAF-0217']]} />
          <TextLink title="Read the Product safety policy" onPress={() => nav.push('/legal', 'Product safety')} />
        </Card>
      </Rise>
      <Rise i={2}>
        <Card tone="sunken">
          <T v="h3">What still works</T>
          {([['check', 'Open orders: finish and deliver them as normal.'], ['wallet', 'Payouts for completed orders are still paid.'], ['chat', 'Messages with buyers and support.']] as [IconName, string][]).map(([icon, t]) => (
            <Row key={t} gap={10} style={{ alignItems: 'flex-start' }}><Icon name={icon} size={16} color={c.ok} /><T v="small" style={{ flex: 1 }}>{t}</T></Row>
          ))}
        </Card>
      </Rise>
      {sent ? <Rise i={3}><Alert tone="ok" icon="check" title="Appeal received">A different reviewer looks at it. We reply within 5 business days, by notification and email.</Alert></Rise> : (
        <Rise i={3}>
          <Card>
            <T v="h3">Appeal this decision</T>
            <T v="small" muted>Tell us what happened. A reviewer who did not make the decision checks it.</T>
            <Field label="Your explanation" required><TextArea value={why} onChangeText={setWhy} placeholder="e.g. The product is registered. The number is A4-1027L, photo attached." /></Field>
            <Row gap={10}>
              <Button title={files ? `${files} file${files > 1 ? 's' : ''} added` : 'Add photos or documents'} icon="upload" variant="secondary" small onPress={() => { setFiles(n => n + 1); toast('File added'); }} style={{ flex: 1 }} />
            </Row>
          </Card>
        </Rise>
      )}
      <View />
    </Screen>
  );
}
