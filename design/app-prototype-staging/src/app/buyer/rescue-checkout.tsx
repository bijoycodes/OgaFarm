/* Buyer · Rescue checkout (F11 R3–R4): fixed price with no quoting; stock is held while you pay. The buyer
   confirms the condition, quantity and collection terms before paying (BR-RSC-02). Pickup in the urgent window,
   or ask transporters for a separate quote (the farmer never sets transport prices). States: pickup, delivery. */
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
import { Badge, Button, Card, CheckRow, Kv, Rise, Row, T } from '@/ui/kit';
import { Choice, Photo } from '@/ui/market';
import { Screen } from '@/ui/screen';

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
      <Row between><T v="label">{delivery ? 'Produce total' : 'Total'}</T><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(total)}</Text></Row>
      {delivery
        ? <Button title="Get delivery quotes" icon="truck" disabled={!ok} onPress={() => nav.push('/buyer/quotes', 'waiting')} />
        : <Button title={`Pay ${naira(total)}`} icon="lock" disabled={!ok} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); nav.replace('/buyer/order', 'pickup order'); }, 1300); }} />}
    </>}>
      <Stack.Screen options={{ title: 'Checkout' }} />
      <Rise>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, backgroundColor: c.harvestSoft }}>
          <Icon name="clock" size={16} color={c.harvest} />
          <Text style={{ fontFamily: fonts.bodySemi, fontSize: size.sm, color: c.harvest }}>Held for you for 10 minutes</Text>
        </View>
      </Rise>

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
        <Choice icon="truck" on={delivery} onPress={() => setState('delivery')} title="Delivery by a verified transporter" sub="Quoted separately by transporters. It must arrive before the sell-by date." />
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
      <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Paid securely through our payment provider. If the farm cannot hand it over, you are refunded in full.</T></Row>
    </Screen>
  );
}
