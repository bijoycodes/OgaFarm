/* Farmer · Suggest a market (F15 R1–R2): name, town, address or landmark, type, market days, products, contact
   person and phone (only with their consent), directions, how you know it. Stays pending until reviewed;
   duplicates are checked (BR-MKT-01, 02). States: default, possible duplicate, submitted. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { MARKET_TYPES, MARKETS } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { Alert, Button, Card, CheckRow, Checklist, Empty, Field, Input, Rise, Row, T } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { PhoneInput } from '@/ui/pickers';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const DAYS = ['Daily', 'Every 4 days (Eke)', 'Every 4 days (Orie)', 'Every 8 days', 'Monday to Friday', 'Weekends', 'Tuesday and Saturday'];

export default function MarketSuggest() {
  const [state, setState] = useScreenState('/farmer/market-suggest', 'Suggest a market', ['default', 'possible duplicate', 'submitted']);
  return <Form key={state === 'possible duplicate' ? 'dup' : 'new'} state={state} setState={setState} />;
}

function Form({ state, setState }: { state: string; setState: (s: string) => void }) {
  const dup = state === 'possible duplicate';
  const nav = useNav();
  const [name, setName] = useState(dup ? 'Ogbe-ogonogo market' : 'Umunede Yam Market');
  const [town, setTown] = useState(dup ? 'Asaba' : 'Umunede');
  const [address, setAddress] = useState(dup ? 'Nnebisi Road' : 'Along the Agbor–Benin expressway, by the filling station');
  const [type, setType] = useState('Produce or wholesale');
  const [days, setDays] = useState('Every 4 days (Orie)');
  const [products, setProducts] = useState('Yam, plantain, garri');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [how, setHow] = useState('I sell there');
  const [busy, setBusy] = useState(false);
  const ready = !!name.trim() && !!town.trim() && !!address.trim() && (!phone.trim() || consent);

  if (state === 'submitted') return (
    <Screen footer={<Button title="Back to markets" onPress={() => nav.replace('/farmer/markets', 'default')} />}>
      <Stack.Screen options={{ title: 'Thank you', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Market sent for review">It stays hidden until our team checks it, usually within a week. We tell you when it goes live.</Empty></Rise>
      <Rise i={1}><Card><Checklist items={[['Submitted', true], ['Under review', false], ['Verified and visible to everyone', false]]} /></Card></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Send for review" icon="check" disabled={!ready} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('submitted'); }, 900); }} />}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Suggest a market</T><T v="small" muted>Help other farmers find where to sell. We check every entry before it shows.</T></Rise>
      {dup && <Rise><Alert tone="warn" icon="alert" title="Is this the same market?" action={<View style={{ marginTop: 8 }}><Button title={`Yes, open ${MARKETS[0].name}`} small variant="secondary" onPress={() => nav.replace('/farmer/market?id=m1', 'default')} /></View>}>{MARKETS[0].name}, {MARKETS[0].town} is already listed and verified.</Alert></Rise>}
      <Rise i={1}>
        <Card>
          <Field label="Market name" required><Input value={name} onChangeText={setName} /></Field>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Town" required><Input value={town} onChangeText={setTown} /></Field></View>
            <View style={{ flex: 1 }}><Field label="Type"><Select label="Type" options={MARKET_TYPES.map(([value, icon]) => ({ value, icon }))} value={type} onChange={setType} /></Field></View>
          </Row>
          <Field label="Address or landmark" required><Input value={address} onChangeText={setAddress} /></Field>
          <Field label="Market days"><Select label="Market days" options={DAYS} value={days} onChange={setDays} /></Field>
          <Field label="Main products"><Input value={products} onChangeText={setProducts} /></Field>
        </Card>
      </Rise>
      <Rise i={2}>
        <Card>
          <T v="h3">Contact person (optional)</T>
          <Field label="Name and role"><Input value={contact} onChangeText={setContact} placeholder="e.g. Mrs. Ifeoma, traders’ union" /></Field>
          <Field label="Phone"><PhoneInput value={phone} onChangeText={setPhone} /></Field>
          {!!phone.trim() && <CheckRow label="This person agreed to have their phone shown publicly" on={consent} onChange={setConsent} />}
        </Card>
      </Rise>
      <Rise i={3}>
        <Card>
          <Field label="How do you know this market?"><Select label="How do you know this market?" options={['I sell there', 'I buy there', 'I live nearby', 'I manage or run it']} value={how} onChange={setHow} /></Field>
          <Field label="Directions (optional)"><TextArea placeholder="e.g. Enter from the back gate on market days." /></Field>
        </Card>
      </Rise>
    </Screen>
  );
}
