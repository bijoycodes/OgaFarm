/* Farmer · Post a rescue deal (F11 R1–R2, BR-RSC-01…03): rescue type, honest condition, real photos, rescue and
   usual price, quantity, sell-by date, pickup window, handling notes, and the food-safety confirmation.
   The listing ends on its own at the sell-by date. States: add, published. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { PriceCut } from '@/components/group';
import { RESCUE_TYPES } from '@/data/group';
import { naira, PRODUCTS } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, CheckRow, Empty, Field, Input, Kv, Press, Rise, Row, T } from '@/ui/kit';
import { Choice, Photo, TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const MINE = PRODUCTS.filter(p => p.farm === 'okafor');
const SELL_BY = ['Today, 7 pm', 'Tomorrow, 6 pm', 'Wed 3 Dec', 'Fri 5 Dec'];
const WINDOWS = ['Today 2–6 pm or tomorrow 7–11 am', 'Today until 6 pm', 'Mon–Sat, 7 am – 5 pm'];

export default function RescueForm() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/farmer/rescue-form', 'Post a rescue deal', ['add', 'published']);
  const nav = useNav();
  const { toast } = useProto();
  const [pid, setPid] = useState('p1');
  const p = MINE.find(x => x.id === pid)!;
  const [type, setType] = useState('Sell soon');
  const [photos, setPhotos] = useState(1);
  const [condition, setCondition] = useState('');
  const [price, setPrice] = useState('200');
  const [qty, setQty] = useState('140');
  const [sellBy, setSellBy] = useState(SELL_BY[1]);
  const [win, setWin] = useState(WINDOWS[0]);
  const [handling, setHandling] = useState('');
  const [safe, setSafe] = useState(false);
  const [busy, setBusy] = useState(false);
  const unit = Number(price) || 0;
  const tooHigh = unit >= p.price;
  const ready = !!condition.trim() && unit > 0 && !tooHigh && !!Number(qty) && photos > 0 && safe;

  if (state === 'published') return (
    <Screen footer={<>
      <Button title="Back to listings" onPress={() => nav.replace('/farmer/listings')} />
      <Button title="Share the deal" icon="share" variant="ghost" onPress={() => toast('Link copied')} />
    </>}>
      <Stack.Screen options={{ title: 'Deal posted', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Your rescue deal is live">Buyers near you who turned on rescue alerts are told now. It ends on its own on {sellBy}.</Empty></Rise>
      <Rise i={1}><Card><Kv rows={[['Product', p.name], ['Price', `${naira(unit)} / ${p.unit}`], ['Quantity', `${qty} ${p.unit}`], ['Pickup', win], ['Ends', sellBy]]} /></Card></Rise>
      <Rise i={2}><Alert tone="info" icon="box">Rescue stock is kept apart from your normal listing, so buyers never mix the two.</Alert></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Post rescue deal" icon="check" disabled={!ready} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('published'); }, 900); }} />}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">Post a rescue deal</T>
        <T v="small" muted>Sell produce that must go fast, or looks imperfect, at a lower fixed price. Be honest about its condition.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Field label="Which product?" required><Select label="Product" value={pid} onChange={setPid} options={MINE.map(x => ({ value: x.id, label: x.name, sub: `${naira(x.price)} / ${x.unit}` }))} /></Field>
          <T v="label">What kind of rescue?</T>
          {RESCUE_TYPES.map(([t, icon, sub]) => <Choice key={t} icon={icon} on={type === t} onPress={() => setType(t)} title={t} sub={sub} />)}
        </Card>
      </Rise>

      <Rise i={2}>
        <Card>
          <Row between><T v="h3">Real photos of this batch</T><T v="small" muted>{photos} of 4</T></Row>
          <Row gap={10} wrap>
            {Array.from({ length: photos }, (_, i) => <Photo key={i} src={p.img} ratio={1} style={{ width: 80 }} />)}
            {photos < 4 && <Press onPress={() => { haptic.tap(); setPhotos(n => n + 1); }} label="Add photo"
              style={{ width: 80, height: 80, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Icon name="camera" size={22} color={c.ink2} /><T v="xs" muted>Add photo</T>
            </Press>}
          </Row>
          <Field label="Condition" required hint="Say exactly what is wrong. Buyers must agree to it before paying.">
            <TextArea value={condition} onChangeText={setCondition} placeholder="e.g. Fully ripe and soft. Good for stew within 2 days. About 1 in 10 has a small split." />
          </Field>
        </Card>
      </Rise>

      <Rise i={3}>
        <Card>
          <T v="h3">Price and quantity</T>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label={`Rescue price / ${p.unit}`} required error={tooHigh ? 'Must be lower than usual' : undefined}><Input value={price} onChangeText={t => setPrice(t.replace(/\D/g, ''))} keyboardType="number-pad" invalid={tooHigh} /></Field></View>
            <View style={{ flex: 1 }}><Field label="Quantity" required><Input value={qty} onChangeText={t => setQty(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
          </Row>
          {unit > 0 && !tooHigh && <PriceCut price={unit} usual={p.price} unit={p.unit} />}
          <Field label="Sell by" hint="The deal ends on its own at this time."><Select label="Sell by" options={SELL_BY} value={sellBy} onChange={setSellBy} /></Field>
          <Field label="Pickup window"><Select label="Pickup window" options={WINDOWS} value={win} onChange={setWin} /></Field>
          <Field label="Handling notes (optional)"><TextArea value={handling} onChangeText={setHandling} placeholder="e.g. Keep cool. Do not stack crates more than 3 high." /></Field>
        </Card>
      </Rise>

      <Rise i={4}>
        <Card style={safe ? undefined : { borderColor: c.harvestFill, borderWidth: 1.5 }}>
          <Row gap={8}><Icon name="shield" size={18} color={c.ok} /><T v="h3">Food safety</T></Row>
          <T v="small" muted>Rescue produce must be safe to eat. Rotten, mouldy, contaminated or unsafe food is not allowed and the listing will be removed.</T>
          <CheckRow label="I confirm this produce is safe to eat and honestly described" on={safe} onChange={setSafe} />
        </Card>
      </Rise>
    </Screen>
  );
}
