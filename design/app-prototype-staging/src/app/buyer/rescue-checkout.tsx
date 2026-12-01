/* Buyer · Rescue checkout (F11 R3–R4): fixed price with no quoting; stock is held while you pay. The buyer
   confirms the condition, quantity and collection terms before paying (BR-RSC-02). Pickup in the urgent window,
   or ask transporters for a separate quote (the farmer never sets transport prices). Perishable: the produce is paid
   now in both cases; with delivery, the transporter's quote follows and is paid separately (client reply 2). States: pickup, delivery. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { RESCUE } from '@/data/group';
import { naira } from '@/data/sample';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, CheckRow, Kv, Rise, Row, T } from '@/ui/kit';
import { Choice, Photo } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { PayBreakdown, withFee } from '@/components/policy';

export default function RescueCheckout() {
  const { c } = useTheme();
  const { id, qty: q } = useLocalSearchParams<{ id?: string; qty?: string }>();
  const r = RESCUE.find(x => x.id === id) ?? RESCUE[0];
  const qty = Number(q) || r.min * 2, total = qty * r.price;
  const [state, setState] = useScreenState('/buyer/rescue-checkout', 'Rescue checkout', ['pickup', 'delivery']);
  const delivery = state === 'delivery';
  const [a, setA] = useState(false), [b, setB] = useState(false), [d, setD] = useState(false);
  const [busy, setBusy] = useState(false);
  const nav = useNav();
  const ok = a && b && d;

  return (
    <Screen footer={<>
      <Row between><View><T v="label">{delivery ? 'Pay now for the produce' : 'Total'}</T><T v="xs" muted>{delivery ? 'Includes gateway fee · delivery paid separately' : 'Includes gateway fee'}</T></View><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(withFee(total))}</Text></Row>
      <Button title={delivery ? `Pay ${naira(withFee(total))} now, then get delivery quotes` : `Pay ${naira(withFee(total))}`} icon="lock" disabled={!ok} loading={busy}
        onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); if (delivery) nav.replace('/buyer/quotes?paid=rescue', 'waiting'); else nav.replace('/buyer/order', 'pickup order'); }, 1300); }} />
    </>}>
      <Stack.Screen options={{ title: 'Checkout' }} />
      <Rise>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, backgroundColor: c.harvestSoft }}>
          <Icon name="clock" size={16} color={c.harvest} />
          <Text style={{ fontFamily: fonts.bodySemi, fontSize: size.sm, color: c.harvest }}>Held for you for 10 minutes</Text>
        </View>
      </Rise>

      <Rise><Alert tone="warn" icon="clock" title="Perishable: pay now to secure it">Rescue produce goes fast. Paying now holds it for you{delivery ? '. Transporters then quote for delivery, and you pay that separately' : ''}.</Alert></Rise>
      <Rise i={1}>
        <Card>
          <Row gap={12}>
            <Photo src={r.img} ratio={1} style={{ width: 64 }} />
            <View style={{ flex: 1, gap: 2 }}><Row gap={6} wrap><T v="label">{r.name}</T><Badge tone="gold">Rescue</Badge></Row><T v="xs" muted>{r.farm} · {r.type}</T><T v="xs" muted>{qty} {r.units} × {naira(r.price)} (usually {naira(r.usual)})</T></View>
          </Row>
          <Kv rows={[['You save', naira(qty * (r.usual - r.price))], ['Sell by', r.sellBy]]} />
        </Card>
      </Rise>

      <Rise i={2} style={{ gap: 10 }}>
        <T v="h3">How you get it</T>
        <Choice icon="pin" on={!delivery} onPress={() => setState('pickup')} title="Pickup at the farm" sub={`${r.window} · free`} />
        <Choice icon="truck" on={delivery} onPress={() => setState('delivery')} title="Delivery by a verified transporter" sub="Pay for the produce now. Transporters then quote, paid separately. It must arrive before the sell-by date." />
      </Rise>

      <Rise i={3}>
        <Card style={{ borderColor: c.harvestFill, borderWidth: 1.5 }}>
          <T v="h3">Please confirm</T>
          <T v="small" muted>“{r.condition}”</T>
          <CheckRow label={`I accept the condition described: ${r.type.toLowerCase()}`} on={a} onChange={setA} />
          <CheckRow label={`I am buying ${qty} ${r.units} at a fixed price, with no returns for this condition`} on={b} onChange={setB} />
          <CheckRow label={delivery ? 'Delivery is a separate cost and must arrive before the sell-by date' : `I will collect ${r.window.toLowerCase()}`} on={d} onChange={setD} />
        </Card>
      </Rise>
      <Rise i={4}>
        <PayBreakdown items={[[`${qty} ${r.units} × ${naira(r.price)}`, total]]} delivery={delivery ? 'Quoted after you pay, paid separately' : 'pickup'} recipient={r.farm}
          terms="Fixed price, no returns for the condition described. If the farm cannot hand it over, you get a full refund." />
      </Rise>
    </Screen>
  );
}
