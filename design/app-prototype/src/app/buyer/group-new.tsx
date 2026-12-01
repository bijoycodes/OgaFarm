/* Buyer · Start a group order (F10 R1): product and farm, quantity per member, number of members (min 4),
   join deadline, collection arrangement, pickup point and date. The farmer then sets the group price and
   approves the pickup point (BR-GRP-02). States: default, sent. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { GROUP_MIN } from '@/data/group';
import { FARMS, naira, PRODUCTS, qtyText, unitFor } from '@/data/sample';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, Checklist, Empty, Field, Input, Kv, Rise, Row, T } from '@/ui/kit';
import { Choice, Photo, Stepper, TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const DEADLINES = ['Mon 1 Dec, 6 pm', 'Wed 3 Dec, 6 pm', 'Fri 5 Dec, 6 pm'];
const DATES = ['Sat 6 Dec', 'Mon 8 Dec', 'Sat 13 Dec'];
const HOW = [
  ['farm', 'pin', 'Pickup at the farm', 'Members collect at the farm gate. Free.'],
  ['point', 'users', 'A collection point near you', 'You suggest a place. The farmer must approve it.'],
  ['delivery', 'truck', 'Group delivery', 'One delivery to the collection point. A transporter quotes it, split between members.']
] as const;

export default function GroupNew() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/buyer/group-new', 'Start a group order', ['default', 'sent']);
  const nav = useNav();
  const [pid, setPid] = useState('p1');
  const p = PRODUCTS.find(x => x.id === pid)!, f = FARMS[p.farm];
  const [title, setTitle] = useState('Tomatoes for Okpanam Road families');
  const [per, setPer] = useState(25);
  const [members, setMembers] = useState(12);
  const [deadline, setDeadline] = useState(DEADLINES[1]);
  const [date, setDate] = useState(DATES[0]);
  const [how, setHow] = useState<(typeof HOW)[number][0]>('point');
  const [point, setPoint] = useState('St. Patrick’s Church gate, Okpanam Road, Asaba');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const total = per * members;
  const ready = !!title.trim() && members >= GROUP_MIN && (how === 'farm' || !!point.trim());

  if (state === 'sent') return (
    <Screen footer={<>
      <Button title="See my groups" onPress={() => nav.replace('/buyer/groups')} />
      <Button title="Open the group page" variant="ghost" onPress={() => nav.replace('/buyer/group', 'waiting for farmer')} />
    </>}>
      <Stack.Screen options={{ title: 'Group requested', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Sent to Okafor Family Farm">The farmer sets the group price and approves your pickup point, usually within a day. Then you can invite people.</Empty></Rise>
      <Rise i={1}><Card><T v="h3">What happens next</T><Checklist items={[['Group requested', true], ['Farmer sets the price and approves the pickup point', false], ['You share the link and people join', false], ['Each member pays their own share', false], ['The farm prepares the order when the group is full', false]]} /></Card></Rise>
      <Rise i={2}><Alert tone="info" icon="lock">You never collect money from anyone. Each member pays their own share through our payment provider, and gets a full refund if the group does not fill.</Alert></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Send to the farmer" icon="check" disabled={!ready} loading={busy}
      onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('sent'); }, 900); }} />}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">Start a group order</T>
        <T v="small" muted>Buy together for a lower price. You need at least {GROUP_MIN} members, including you.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Field label="What are you buying?" required>
            <Select label="Product" value={pid} onChange={setPid} options={PRODUCTS.filter(x => FARMS[x.farm].verified).map(x => ({ value: x.id, label: x.name, sub: FARMS[x.farm].name }))} />
          </Field>
          <Row gap={12}>
            <Photo src={p.img} ratio={1} style={{ width: 56 }} />
            <View style={{ flex: 1 }}><T v="label">{f.name}</T><T v="xs" muted>{f.place} · usually {naira(p.price)} / {p.unit}</T></View>
          </Row>
          <Field label="Group name" hint="Members see this on the invite."><Input value={title} onChangeText={setTitle} /></Field>
        </Card>
      </Rise>

      <Rise i={2}>
        <Card>
          <T v="h3">Quantity</T>
          <Row between>
            <View style={{ flex: 1, gap: 2 }}><T v="label">Each member gets</T><T v="xs" muted>One share</T></View>
            <Stepper value={per} onChange={setPer} min={p.min} step={p.min >= 10 ? 5 : 1} unit={unitFor(p.unit, per)} label="Quantity per member" />
          </Row>
          <Row between>
            <View style={{ flex: 1, gap: 2 }}><T v="label">Members</T><T v="xs" muted>Minimum {GROUP_MIN}</T></View>
            <Stepper value={members} onChange={setMembers} min={GROUP_MIN} unit="people" label="Number of members" />
          </Row>
          <Kv rows={[['Group total', qtyText(total, p.unit)], ['Farm has', p.qty]]} />
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="tag" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>The farmer sets the group price per {p.unit}. You see it before anyone pays.</T></Row>
        </Card>
      </Rise>

      <Rise i={3} style={{ gap: 10 }}>
        <T v="h3">How members get it</T>
        {HOW.map(([k, icon, t, sub]) => <Choice key={k} icon={icon} on={how === k} onPress={() => setHow(k)} title={t} sub={sub} />)}
      </Rise>

      <Rise i={4}>
        <Card>
          {how !== 'farm' && <Field label="Collection point" required hint="Somewhere safe and easy to find. The farmer approves it."><Input value={point} onChangeText={setPoint} /></Field>}
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Join by"><Select label="Join by" options={DEADLINES} value={deadline} onChange={setDeadline} /></Field></View>
            <View style={{ flex: 1 }}><Field label="Collect on"><Select label="Collect on" options={DATES} value={date} onChange={setDate} /></Field></View>
          </Row>
          <Field label="Note for the farmer (optional)"><TextArea value={note} onChangeText={setNote} placeholder="e.g. We can collect from 9 am. Crates returned." /></Field>
        </Card>
      </Rise>

      <Rise i={5}>
        <Card tone="sunken">
          <Row between><T v="label">Usual price for the group</T><Text style={{ fontFamily: fonts.bodyBold, fontSize: size.md, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(total * p.price)}</Text></Row>
          <T v="xs" muted>Group prices are usually 10–20% lower. If the group does not fill by {deadline.split(',')[0]}, it is cancelled and everyone who paid is refunded in full.</T>
        </Card>
      </Rise>
      {how === 'delivery' && <Alert tone="info" icon="truck">Delivery is quoted by verified transporters after the group fills. The cost is split equally between members.</Alert>}
      {total > 2000 && <Alert tone="warn" icon="alert">That is more than the farm has. The farmer may cap the group.</Alert>}
    </Screen>
  );
}
