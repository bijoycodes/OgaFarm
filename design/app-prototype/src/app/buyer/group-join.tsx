/* Buyer · Join a group and pay your share (F10 R2, BR-PAY-07): number of shares (capped by the room left),
   pickup point, what happens if the group does not fill, pay only your own share. States: default, paid. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { FundBar } from '@/components/group';
import { GROUP as G, MEMBERS } from '@/data/group';
import { naira } from '@/data/sample';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, CheckRow, Empty, Field, Kv, Rise, Row, T } from '@/ui/kit';
import { Photo, Stepper } from '@/ui/market';
import { PhoneInput } from '@/ui/pickers';
import { Screen } from '@/ui/screen';
import { gatewayFee, paidTo, REFUND_TIMING } from '@/components/policy';

export default function GroupJoin() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/buyer/group-join', 'Join and pay your share', ['default', 'paid']);
  const nav = useNav();
  const paid = MEMBERS.filter(m => m.paid).reduce((n, m) => n + m.share, 0);
  const room = G.cap - paid - 1; // Funmi's unpaid share is still held for her
  const [shares, setShares] = useState(1);
  const [phone, setPhone] = useState('803 555 0199');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const total = shares * G.perMember * G.price, fee = gatewayFee(total);

  if (state === 'paid') return (
    <Screen footer={<>
      <Button title="Open the group" onPress={() => nav.replace('/buyer/group', 'open')} />
      <Button title="Invite someone" icon="share" variant="ghost" onPress={() => nav.replace('/buyer/group', 'open')} />
    </>}>
      <Stack.Screen options={{ title: 'You joined', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title={`You are in: ${naira(total + fee)} paid`}>Your payment is held by our payment provider, not by OgaFarm or the organiser. If the group does not fill by {G.deadline}, you get a full refund.</Empty></Rise>
      <Rise i={1}><Card><FundBar paid={paid + shares} target={G.target} cap={G.cap} /><T v="xs" muted>{Math.max(0, G.target - paid - shares)} more shares needed. Share the link to fill it faster.</T></Card></Rise>
      <Rise i={2}><Alert tone="info" icon="bell">We tell you when the group is full, when the farm is packing, and the day before collection.</Alert></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<>
      <Row between><View><T v="label">Your share</T><T v="xs" muted>Includes {naira(fee)} gateway fee</T></View><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(total + fee)}</Text></Row>
      <Button title={`Pay ${naira(total + fee)}`} icon="lock" disabled={!ok} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('paid'); }, 1300); }} />
    </>}>
      <Stack.Screen options={{ title: 'Join the group' }} />
      <Rise>
        <Card>
          <Row gap={12}>
            <Photo src={G.img} ratio={1} style={{ width: 64 }} />
            <View style={{ flex: 1 }}><T v="label">{G.title}</T><T v="xs" muted>{G.farm} · organised by Ngozi Eze</T><T v="xs" muted>{naira(G.price)} / kg (usually {naira(G.usual)})</T></View>
          </Row>
          <Row between>
            <View style={{ flex: 1, gap: 2 }}><T v="label">Shares</T><T v="xs" muted>{G.perMember} kg each · {room} left</T></View>
            <Stepper value={shares} onChange={v => setShares(Math.min(v, Math.min(3, room)))} min={1} unit={shares === 1 ? 'share' : 'shares'} label="Number of shares" />
          </Row>
          <Kv rows={[[`${shares * G.perMember} kg × ${naira(G.price)}`, naira(total)], ['You save', naira(shares * G.perMember * (G.usual - G.price))], ['Collection', 'Free'], ['Payment gateway fee', naira(fee)], ['Total you pay', naira(total + fee)]]} />
        </Card>
      </Rise>

      <Rise i={1}>
        <Card>
          <T v="h3">Collection</T>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <Icon name="pin" size={20} color={c.primaryInk} />
            <View style={{ flex: 1 }}><T v="label">{G.point}</T><T v="xs" muted>{G.date} · {G.pointSub}</T></View>
          </Row>
          <Field label="Your phone" hint="Only the farm and the organiser see it, for collection day."><PhoneInput value={phone} onChangeText={setPhone} /></Field>
        </Card>
      </Rise>

      <Rise i={2}>
        <Card tone="sunken">
          <T v="h3">Before you pay</T>
          {[['lock', `You pay only your own share. ${paidTo(G.farm)} Never send money to the organiser.`], ['coins', `Not full by ${G.deadline}? The group is cancelled and you get a full refund. ${REFUND_TIMING}`], ['users', 'You can leave and get your money back until the group is full.'], ['clock', 'Not collected on the day? The farm keeps it until 5 pm the next day.']].map(([icon, text]) => (
            <Row key={text} gap={10} style={{ alignItems: 'flex-start' }}><Icon name={icon as 'lock'} size={16} color={c.ink2} /><T v="small" style={{ flex: 1 }}>{text}</T></Row>
          ))}
          <CheckRow label="I understand how the group and refunds work" on={ok} onChange={setOk} />
        </Card>
      </Rise>
      {room <= 3 && <Alert tone="warn" icon="alert">Only {room} shares left. The farm cannot supply more for this group.</Alert>}
    </Screen>
  );
}
