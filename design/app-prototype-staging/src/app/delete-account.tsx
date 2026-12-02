/* Delete account (Deletion policy §4–9, client reply 3): nothing is deleted instantly. A verified request switches the
   account off at once; the user can cancel for 30 days; after that personal details are removed or anonymised and
   orders, payments and invoices are kept for 6 years under an anonymous ID. Open orders must finish first.
   States: warning, open orders, verify, scheduled, cancelled. */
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
  const [state, setState] = useScreenState('/delete-account', 'Delete account', ['warning', 'open orders', 'verify', 'scheduled', 'cancelled']);
  const nav = useNav();
  const acct = useAccount();
  const [ok, setOk] = useState(false);
  const [pw, setPw] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const blocked = state === 'open orders';

  if (state === 'cancelled') return (
    <Screen footer={<Button title="Back to my account" onPress={() => nav.replace('/account')} />}>
      <Stack.Screen options={{ title: 'Deletion cancelled', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Your account is back on">Your storefront, listings and messages are as you left them. Renewals stay off until you turn them on again.</Empty></Rise>
    </Screen>
  );

  if (state === 'scheduled') return (
    <Screen footer={<>
      <Button title="Cancel deletion and keep my account" onPress={() => { haptic.success(); setState('cancelled'); }} />
      <Button title="Sign out" variant="ghost" onPress={() => router.replace('/auth/welcome' as never)} />
    </>}>
      <Stack.Screen options={{ title: 'Deletion requested', headerBackVisible: false }} />
      <Rise><Empty icon="clock" tone="warn" title="Your account is switched off">Nobody can see your profile or listings now. You have 30 days to change your mind. On 1 Jan 2027 your personal details are removed or anonymised.</Empty></Rise>
      <Rise i={1}><Card><Kv rows={[['Requested', 'Tue 2 Dec 2026'], ['You can cancel until', 'Wed 31 Dec 2026'], ['Personal details removed', 'Thu 1 Jan 2027'], ['Reference', 'DEL-0091']]} /></Card></Rise>
      <Rise i={2}><Card tone="sunken"><T v="h3">What we keep, and why</T><Kv rows={[['Orders, payments and invoices', '6 years, under an anonymous ID · tax and accounting law'], ['Records of open disputes', 'Until resolved'], ['Marketing opt-out', 'So we never message you again'], ['Encrypted backups', 'Up to 90 days, then gone']]} /></Card></Rise>
      <Rise i={3}><Alert tone="info" icon="mail">We email you now, and again when it is complete, listing what was kept and why. You can also ask about it at info@chatplianceconsultancy.com.</Alert></Rise>
    </Screen>
  );

  if (state === 'verify') return (
    <Screen keyboard footer={<Button title="Request deletion" variant="danger" disabled={pw.length < 8 || code.length !== 6} loading={busy}
      onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('scheduled'); }, 1100); }} />}>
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
      <Alert tone="info" icon="clock">Your account is switched off as soon as you confirm. You can cancel within 30 days and everything comes back.</Alert>
    </Screen>
  );

  const ITEMS: [IconName, string, string][] = [
    ['store', 'Your storefront and listings', 'Hidden at once. You have 30 days to cancel and get them back.'],
    ['user', 'Your personal details', 'Removed or anonymised after 30 days. Nothing is deleted instantly.'],
    ['calendar', 'Your subscription', 'Future renewals are cancelled. Time already paid is not refunded.'],
    ['wallet', 'Payouts on the way', 'Still paid to your account. Delete after they arrive if you can.'],
    ['doc', 'What we must keep', 'Orders, payments and invoices for 6 years under an anonymous ID. Anything linked to an open dispute until it is resolved.']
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
      {!blocked && <Rise i={3}><CheckRow label="I understand my account is switched off now, my personal details are removed after 30 days, and paid time is not refunded" on={ok} onChange={setOk} /></Rise>}
      <Button title="Download my data first" variant="ghost" icon="upload" onPress={() => nav.push('/privacy', 'default')} />
    </Screen>
  );
}
