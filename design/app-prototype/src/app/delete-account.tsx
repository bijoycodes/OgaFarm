/* Delete account (Deletion policy §4–9): what happens, open orders that must finish first, renewals cancelled with
   no refund, what is kept and why, identity check, then the completion notice. States: warning, open orders, verify, done. */
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useAccount, useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from '@/ui/Icon';
import { Alert, Button, Card, CheckRow, CodeBoxes, Empty, Field, Kv, PasswordInput, Rise, Row, Status, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';

export default function DeleteAccount() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/delete-account', 'Delete account', ['warning', 'open orders', 'verify', 'done']);
  const nav = useNav();
  const acct = useAccount();
  const [ok, setOk] = useState(false);
  const [pw, setPw] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const blocked = state === 'open orders';

  if (state === 'done') return (
    <Screen footer={<Button title="Close" onPress={() => router.replace('/auth/welcome' as never)} />}>
      <Stack.Screen options={{ title: 'Account deleted', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Your account is being deleted">You are signed out. Your profile, listings and messages are removed within 30 days. We email you when it is complete.</Empty></Rise>
      <Rise i={1}><Card tone="sunken"><T v="h3">What we keep, and why</T><Kv rows={[['Payment and tax records', '6 years · the law requires it'], ['Records of open disputes', 'Until resolved'], ['Marketing opt-out', 'So we never message you again'], ['Encrypted backups', 'Up to 90 days, then gone']]} /></Card></Rise>
    </Screen>
  );

  if (state === 'verify') return (
    <Screen keyboard footer={<Button title="Delete my account" variant="danger" disabled={pw.length < 8 || code.length !== 6} loading={busy}
      onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('done'); }, 1100); }} />}>
      <Stack.Screen options={{ title: 'Confirm it is you' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Confirm it is you</T><T v="small" muted>So no one else can delete your account.</T></Rise>
      <Rise i={1}>
        <Card>
          <Field label="Password" required><PasswordInput value={pw} onChangeText={setPw} /></Field>
          <Field label={`Code sent to ${acct.key === 'emeka' ? '+234 803 ••• 4567' : '+234 806 ••• 0142'}`} required hint="Sample: any 6 digits.">
            <View><CodeBoxes value={code} /></View>
          </Field>
          <Row gap={8} wrap>{['1', '2', '3', '4', '5', '6'].map(d => <Button key={d} title={d} small variant="secondary" onPress={() => setCode(v => (v + d).slice(0, 6))} />)}<Button title="Clear" small variant="ghost" onPress={() => setCode('')} /></Row>
        </Card>
      </Rise>
      <Alert tone="danger" icon="alert">This cannot be undone. You would need a new account and a new plan to sell again.</Alert>
    </Screen>
  );

  const ITEMS: [IconName, string, string][] = [
    ['store', 'Your storefront and listings', 'Hidden now, deleted within 30 days.'],
    ['calendar', 'Your subscription', 'Future renewals are cancelled. Time already paid is not refunded.'],
    ['wallet', 'Payouts on the way', 'Still paid to your account. Delete after they arrive if you can.'],
    ['doc', 'What we must keep', 'Payment and tax records for 6 years. Anything linked to an open dispute until it is resolved.']
  ];
  return (
    <Screen footer={blocked
      ? <Button title="See open orders" onPress={() => nav.push('/farmer/orders')} />
      : <Button title="Continue" variant="danger" disabled={!ok} onPress={() => setState('verify')} />}>
      <Stack.Screen options={{ title: 'Delete account' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Delete your account?</T><T v="small" muted>{acct.name} · all roles on this account</T></Rise>
      {blocked && <Rise><Alert tone="warn" icon="box" title="Finish 2 open orders first">OGF-10452 is in transit and OGF-10288 has an open dispute. You can delete your account when they are complete, so no buyer is left without their order or refund.</Alert></Rise>}
      {blocked && <Rise i={1}><Card><Row between><T v="label">OGF-10452 · Tomatoes 60 kg</T><Status s="In transit" /></Row><Row between><T v="label">OGF-10288 · Plantain</T><Status s="Under review" /></Row></Card></Rise>}
      <Rise i={2}>
        <Card>
          {ITEMS.map(([icon, t, s]) => (
            <Row key={t} gap={12} style={{ alignItems: 'flex-start' }}>
              <Icon name={icon} size={20} color={c.ink2} />
              <View style={{ flex: 1 }}><T v="label">{t}</T><T v="small" muted>{s}</T></View>
            </Row>
          ))}
        </Card>
      </Rise>
      {!blocked && <Rise i={3}><CheckRow label="I understand my account and data will be deleted, and paid time is not refunded" on={ok} onChange={setOk} /></Rise>}
      <Button title="Download my data first" variant="ghost" icon="upload" onPress={() => nav.push('/privacy', 'default')} />
    </Screen>
  );
}
