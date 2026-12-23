/* Buyer · Post a buying request (F09 R1): product and grade, quantity and unit, destination, deadline, delivery speed,
   delivery method, how often, urgent. Your contact stays hidden until you accept a quote. States: default, air cargo, posted. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ParcelFields } from '@/components/parcel';
import { CATS } from '@/data/delivery';
import { UNITS } from '@/data/farmer';
import { FREQUENCIES, INPUT_CATS, METHODS, SPEEDS } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, Checklist, Empty, Field, Input, Rise, Row, SwitchCard, T, TextLink } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const DEADLINES = ['Tomorrow', 'In 3 days', 'Fri 5 Dec', 'Mon 8 Dec', 'In 2 weeks'];
const ALL_CATS = [...CATS.map(([value, icon]) => ({ value, icon, sub: 'Produce' })), ...INPUT_CATS.map(([value, icon]) => ({ value, icon, sub: 'Farm input' }))];

export default function RfqNew() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/buyer/rfq-new', 'Post a buying request', ['default', 'air cargo', 'posted']);
  const nav = useNav();
  const { toast } = useProto();
  const [item, setItem] = useState('Sweet peppers (tatashe)');
  const [grade, setGrade] = useState('Fresh, firm, red');
  const [cat, setCat] = useState('Vegetables');
  const [qty, setQty] = useState('100');
  const [unit, setUnit] = useState('Derica');
  const [dest, setDest] = useState('Mama Ngozi Kitchen, Nnebisi Road, Asaba');
  const [deadline, setDeadline] = useState(DEADLINES[2]);
  const [speed, setSpeed] = useState('Within 24 hours');
  const [picked, setMethod] = useState<string | null>(null);
  const method = picked ?? (state === 'air cargo' ? METHODS.find(m => m.startsWith('Air'))! : 'Road');
  const [freq, setFreq] = useState('Weekly');
  const [urgent, setUrgent] = useState(false);
  const [kg, setKg] = useState('90');
  const [packs, setPacks] = useState('');
  const [dims, setDims] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = !!item.trim() && !!Number(qty) && !!Number(kg) && !!dest.trim();

  if (state === 'posted') return (
    <Screen footer={<>
      <Button title="See my requests" onPress={() => nav.replace('/buyer/requests')} />
      <Button title="Keep browsing" variant="ghost" onPress={() => nav.replace('/buyer/browse')} />
    </>}>
      <Stack.Screen options={{ title: 'Request posted', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Your request is live">{urgent ? 'Urgent: the 3 best-matched sellers are asked first. If they do not reply within 2 hours, we ask more sellers.' : 'We sent it to 9 verified sellers whose stock matches. Quotes usually arrive within a few hours.'}</Empty></Rise>
      <Rise i={1}><Card><T v="h3">What happens next</T><Checklist items={[['Request posted', true], ['Sellers send quotes before the deadline', false], ['You compare and choose one', false], ['You create the order and pay', false]]} /></Card></Rise>
      <Rise i={2}><Alert tone="info" icon="lock">Sellers see your business type and area, not your name or phone, until you accept a quote.</Alert></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Row gap={10}>
      <Button title="Save draft" variant="secondary" onPress={() => { toast('Draft saved'); nav.replace('/buyer/requests'); }} style={{ flex: 1 }} />
      <Button title="Post request" icon="check" disabled={!ready} loading={busy} style={{ flex: 1 }}
        onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('posted'); }, 900); }} />
    </Row>}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">What do you need?</T>
        <T v="small" muted>Post it once. Verified sellers with matching stock send you quotes. A request is not an order.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Field label="Product" required><Input value={item} onChangeText={setItem} placeholder="e.g. Fresh tomatoes, NPK fertiliser" /></Field>
          <Field label="Grade or specification" hint="Size, variety, ripeness, brand."><Input value={grade} onChangeText={setGrade} placeholder="e.g. Grade A, Roma" /></Field>
          <Field label="Category" hint="Used to match sellers."><Select label="Category" options={ALL_CATS} value={cat} onChange={setCat} /></Field>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Quantity" required><Input value={qty} onChangeText={t => setQty(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Unit"><Select label="Unit" options={UNITS} value={unit} onChange={setUnit} /></Field></View>
          </Row>
          <Field label="How often"><Select label="How often" options={FREQUENCIES} value={freq} onChange={setFreq} /></Field>
        </Card>
      </Rise>

      <Rise i={2}>
        <Card>
          <T v="h3">Delivery</T>
          <Field label="Deliver to" required><Input value={dest} onChangeText={setDest} /></Field>
          <Field label="How fast"><Select label="How fast" options={SPEEDS} value={speed} onChange={setSpeed} /></Field>
          <Field label="Transport" hint="Transport is always priced separately."><Select label="Transport" options={METHODS} value={method} onChange={setMethod} /></Field>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Total weight (kg)" required><Input value={kg} onChangeText={t => setKg(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="e.g. 90" accessibilityLabel="Estimated total weight in kilograms" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Packages"><Input value={packs} onChangeText={setPacks} placeholder="e.g. 4 cartons" /></Field></View>
          </Row>
          <T v="xs" muted>An estimate is fine. It is used to price the transport and is checked when the goods are handed over.</T>
          {method.startsWith('Air') && <Field label="Size of each package (cm)" hint="Length × width × height. Air cargo is priced by weight and size."><Input value={dims} onChangeText={setDims} placeholder="e.g. 50 × 40 × 30" /></Field>}
          {method.startsWith('Air') && <ParcelFields desc={item} />}
          {method.startsWith('Air') && <Alert tone="info" icon="lock" title="Air cargo and international" action={<TextLink title="Check the shipping rules first" onPress={() => nav.push('/goods-advisory', 'Canada')} />}>You can pay only after the logistics provider confirms the shipment is allowed and sends the freight quote. Check the Nigerian export and destination import rules before you ask.</Alert>}
          <Field label="Quotes by"><Select label="Quotes by" options={DEADLINES} value={deadline} onChange={setDeadline} /></Field>
        </Card>
      </Rise>

      <Rise i={3} style={{ gap: 10 }}>
        <SwitchCard label="Urgent" on={urgent} onChange={setUrgent} onText="Top 3 sellers are asked first, then more" offText="All matching sellers are asked at once" />
        <Field label="Notes for sellers (optional)"><TextArea value={notes} onChangeText={setNotes} placeholder="e.g. Deliver before 9 am. Crates returned." /></Field>
        <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Sellers see your business type and area. Your name and phone are shared only with the seller whose quote you accept.</T></Row>
      </Rise>
    </Screen>
  );
}
