/* Farmer · Group order request (F10 R1, R3, BR-GRP-02): the farmer sets the group unit price, caps the shares to
   available stock (BR-GRP-04), and approves or changes the collection point. Then follows funding and prepares
   the order when funded. On collection day each member gives their own pickup code; a share is handed over only
   when the code matches. States: request, approved, funded, collection. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { FundBar } from '@/components/group';
import { GROUP_REQUEST as R } from '@/data/group';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, Field, Input, Kv, Rise, Row, Status, T, Timeline } from '@/ui/kit';
import { Choice, Photo, Stepper, Who } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { CodeCheck } from '@/components/policy';
import { Select } from '@/ui/select';

export default function GroupRequest() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/farmer/group-request', 'Group order request', ['request', 'approved', 'funded', 'collection']);
  const nav = useNav();
  const { toast } = useProto();
  const [price, setPrice] = useState('500');
  const [cap, setCap] = useState(14);
  const [where, setWhere] = useState<'theirs' | 'farm' | 'other'>('theirs');
  const [other, setOther] = useState('');
  const [busy, setBusy] = useState(false);
  const unit = Number(price) || 0;
  const pct = Math.round((1 - unit / R.usual) * 100);
  const maxCap = Math.floor(R.stock / R.perMember);
  const ready = unit > 0 && unit <= R.usual && (where !== 'other' || !!other.trim());
  const point = where === 'farm' ? 'Farm gate, Issele-Uku' : where === 'other' ? other || 'Your suggested point' : R.proposed;
  const request = state === 'request', collection = state === 'collection';
  const PICKUPS = [['Blessing Ikem', '2 shares', '5126'], ['Ada Nnaji', '1 share', '3390'], ['Kemi Ojo', '1 share', '7741'], ['Rita Okolie', '2 shares', '0458']] as const;
  const [done, setDone] = useState<string[]>(['Rita Okolie']);
  const [who, setWho] = useState<string>(PICKUPS[0][0]);
  const pick = PICKUPS.find(p => p[0] === who) ?? PICKUPS[0];

  const footer = request ? <Row gap={10}>
      <Button title="Decline" variant="secondary" onPress={() => { toast('Request declined. The organiser is told.'); nav.replace('/farmer/home'); }} style={{ flex: 1 }} />
      <Button title="Approve" icon="check" disabled={!ready} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('approved'); toast('Group approved. Members can now join.'); }, 800); }} style={{ flex: 1 }} />
    </Row>
    : collection ? undefined
    : state === 'funded' ? <Button title="Start preparing" icon="box" onPress={() => { haptic.success(); toast('Members told the farm is packing'); }} />
    : undefined;

  return (
    <Screen keyboard footer={footer}>
      <Stack.Screen options={{ title: R.id }} />
      <Rise style={{ gap: 6 }}>
        <Row gap={8} wrap><Status s={request ? 'New' : collection ? 'Fulfilment' : state === 'funded' ? 'Funded' : 'Open'} /><Badge icon="users">Group order</Badge></Row>
        <T v="h2">{R.members} × {R.perMember} {R.units} of {R.item.toLowerCase()}</T>
        <T v="small" muted>{R.members * R.perMember} {R.units} in total · collect {R.date}{request ? ` · join by ${R.deadline}` : ''}</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Who initials="AM" name={R.organiser} sub={R.organiserSub} verified />
          <Row gap={12}>
            <Photo src={R.img} ratio={1} style={{ width: 56 }} />
            <View style={{ flex: 1 }}><T v="label">{R.item}</T><T v="xs" muted>Your listing · {naira(R.usual)} / {R.unit} · {R.stock} {R.units} in stock</T></View>
          </Row>
        </Card>
      </Rise>

      {request ? <>
        <Rise i={2}>
          <Card>
            <T v="h3">Your group price</T>
            <Field label={`Price per ${R.unit} (₦)`} required hint={unit > R.usual ? 'Must not be higher than your usual price.' : `${pct > 0 ? `${pct}% below` : 'Same as'} your usual ${naira(R.usual)}.`} error={unit > R.usual ? 'Higher than your usual price' : undefined}>
              <Input value={price} onChangeText={t => setPrice(t.replace(/\D/g, ''))} keyboardType="number-pad" invalid={unit > R.usual} />
            </Field>
            <Row between>
              <View style={{ flex: 1, gap: 2 }}><T v="label">Most shares you can supply</T><T v="xs" muted>Stock allows up to {maxCap}. The group closes when full.</T></View>
              <Stepper value={cap} onChange={v => setCap(Math.min(v, maxCap))} min={4} unit="shares" label="Most shares" />
            </Row>
            <Kv rows={[['Each member pays', naira(unit * R.perMember)], ['If the group fills', naira(unit * R.perMember * Math.min(cap, R.members))]]} />
          </Card>
        </Rise>
        {cap < R.members && <Alert tone="info" icon="info">The organiser asked for {R.members} members. You can supply {cap}, so the group closes at {cap}.</Alert>}

        <Rise i={3} style={{ gap: 10 }}>
          <T v="h3">Collection point</T>
          <Choice icon="pin" on={where === 'theirs'} onPress={() => setWhere('theirs')} title="Approve their point" sub={`${R.proposed} · suggested by the organiser`} />
          <Choice icon="store" on={where === 'farm'} onPress={() => setWhere('farm')} title="Farm gate only" sub="Members collect at your farm, Issele-Uku." />
          <Choice icon="map" on={where === 'other'} onPress={() => setWhere('other')} title="Suggest another point">
            {where === 'other' && <Input value={other} onChangeText={setOther} placeholder="e.g. Asaba main market, gate 1" />}
          </Choice>
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="truck" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>If the group wants delivery, transporters quote it separately. You never set transport prices.</T></Row>
        </Rise>
      </> : <>
        <Rise i={2}>
          <Card>
            <Row between><T v="h3">Funding</T>{state === 'approved' && <Badge tone="warn" icon="clock">Closes {R.deadline}</Badge>}</Row>
            <FundBar paid={state === 'funded' || collection ? cap : 9} target={cap} />
            <T v="xs" muted>{state === 'funded' || collection ? 'Every share is paid. Each share is paid out 24 hours after that member collects with their code.' : 'Members pay their own shares. If the group does not fill by the deadline, it is cancelled and everyone is refunded.'}</T>
          </Card>
        </Rise>
        <Rise i={3}>
          <Card>
            <Kv rows={[['Group price', `${naira(unit)} / ${R.unit}`], ['Shares', `${cap} × ${R.perMember} ${R.units}`], ['Collection', point], ['Date', `${R.date}, 9–11 am`]]} />
            <Row between style={{ alignItems: 'flex-end' }}>
              <T v="label">{state === 'funded' || collection ? 'You receive' : 'If it fills'}</T>
              <Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(unit * R.perMember * cap)}</Text>
            </Row>
          </Card>
        </Rise>
        {state === 'funded' && <Alert tone="ok" icon="check" title="Stock reserved">{cap * R.perMember} {R.units} are held for this group and no longer show as available.</Alert>}
        {collection && <Rise i={4}>
          <Card>
            <T v="h3">Collection: check each member’s code</T>
            <T v="small" muted>Hand over a share only when the member’s own pickup code matches. {done.length} of {PICKUPS.length} collected.</T>
            <Field label="Member"><Select label="Member" options={PICKUPS.filter(p => !done.includes(p[0])).map(([n, sh]) => ({ value: n, sub: sh }))} value={who} onChange={setWho} /></Field>
            {done.includes(pick[0]) ? <T v="small" muted>All members have collected.</T>
              : <CodeCheck key={pick[0]} label={`${pick[0]}’s pickup code`} code={pick[2]} confirmTitle={`Hand over ${pick[1]}`} onConfirmed={() => { const left = PICKUPS.find(p => p[0] !== pick[0] && !done.includes(p[0])); setDone(d => [...d, pick[0]]); if (left) setWho(left[0]); toast(`${pick[0]} collected. They have 24 hours to report a problem.`); }} />}
            {PICKUPS.map(([n, sh]) => <Row key={n} between><T v="small">{n} · {sh}</T><Status s={done.includes(n) ? 'Collected' : 'Waiting'} /></Row>)}
          </Card>
        </Rise>}
        <Rise i={4}>
          <Card>
            <T v="h3">Progress</T>
            <Timeline steps={[['Approved', 'You set the price and point'], ['Funded', state === 'funded' || collection ? 'All shares paid' : `${cap} shares needed`], ['Preparing', ''], ['Collection', R.date], ['Completed', '']]} done={collection ? 3 : state === 'funded' ? 2 : 1} />
          </Card>
        </Rise>
      </>}
    </Screen>
  );
}
