/* Buyer · Ask a supplier for a quote (enquiry, F06 R4): quantity, delivery or collection, needed by, message.
   An enquiry is not an order: the supplier replies with a final price and stock. States: default, sent. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { InputTile } from '@/components/supplier';
import { naira, qtyText } from '@/data/sample';
import { INPUTS, SUPPLIER } from '@/data/supplier';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { Alert, Badge, Button, Card, Empty, Field, Input, Kv, Rise, Row, Status, T } from '@/ui/kit';
import { Stepper, TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const WHEN = ['As soon as possible', 'This week', 'Fri 5 Dec', 'Next week', 'Before planting (January)'];
const HOW = [{ value: 'Deliver to me', sub: 'The supplier quotes delivery separately' }, { value: 'I will collect', sub: `From ${SUPPLIER.place}` }];

export default function Enquiry() {
  const [state, setState] = useScreenState('/buyer/enquiry', 'Ask for a quote', ['default', 'sent']);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const p = INPUTS.find(x => x.id === id) ?? INPUTS[0];
  const nav = useNav();
  const [qty, setQty] = useState(Math.max(p.min, 20));
  const [how, setHow] = useState(HOW[0].value);
  const [to, setTo] = useState('Okafor Family Farm, Issele-Uku');
  const [when, setWhen] = useState(WHEN[2]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (state === 'sent') return (
    <Screen footer={<>
      <Button title="See the quote status" onPress={() => nav.push('/buyer/supplier-quote', 'waiting')} />
      <Button title="Back to the store" variant="secondary" onPress={() => nav.replace('/buyer/supplier')} />
      <Button title="Keep browsing" variant="ghost" onPress={() => nav.replace('/buyer/browse')} />
    </>}>
      <Stack.Screen options={{ title: 'Enquiry sent', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Enquiry sent">{SUPPLIER.name} usually replies within 2 hours. We notify you when the quote arrives. Then you can accept and pay, decline, or message them.</Empty></Rise>
      <Rise i={1}><Card><Kv rows={[['Item', p.name], ['Quantity', qtyText(qty, p.unit)], ['Delivery', how], ['Needed by', when], ['Guide price', naira(p.price * qty)]]} /></Card></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Send enquiry" icon="check" loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('sent'); }, 800); }} />}>
      <Stack.Screen options={{ title: 'Ask for a quote' }} />
      <Rise>
        <Card>
          <Row gap={12}>
            <InputTile cat={p.cat} />
            <View style={{ flex: 1, gap: 3 }}>
              <T v="label">{p.name}</T>
              <T v="xs" muted>{p.brand} · {p.pack} · {SUPPLIER.name}</T>
              <Row gap={6} wrap><Status s={p.status} />{p.next && <Badge tone="info" icon="calendar">{p.next}</Badge>}</Row>
            </View>
          </Row>
          <Row between><T v="small" muted>Guide price</T><T v="label">{naira(p.price)} / {p.unit}</T></Row>
          {p.note && <T v="xs" muted>{p.note}</T>}
        </Card>
      </Rise>

      <Rise i={1}>
        <Card>
          <Stepper label={`How many (${p.unit}s)`} value={qty} onChange={setQty} min={p.min} unit={p.unit} />
          <T v="xs" muted>Minimum order {p.min} · guide total {naira(p.price * qty)}</T>
          <Field label="Delivery"><Select label="Delivery" options={HOW} value={how} onChange={setHow} /></Field>
          {how === 'Deliver to me' && <Field label="Deliver to"><Input value={to} onChangeText={setTo} /></Field>}
          <Field label="Needed by"><Select label="Needed by" options={WHEN} value={when} onChange={setWhen} /></Field>
          <Field label="Message (optional)"><TextArea value={msg} onChangeText={setMsg} placeholder="e.g. For 2 hectares of maize. Can you split delivery?" /></Field>
        </Card>
      </Rise>
      {p.status === 'Out of stock' || p.status === 'Expected on date'
        ? <Rise i={2}><Alert tone="info" icon="calendar">{p.status === 'Out of stock' ? 'Out of stock right now.' : `Next stock on ${p.next}.`} The supplier can still quote and reserve some for you.</Alert></Rise>
        : <Rise i={2}><Alert tone="info" icon="info">An enquiry is not an order. You pay only after you accept the supplier's quote.</Alert></Rise>}
    </Screen>
  );
}
