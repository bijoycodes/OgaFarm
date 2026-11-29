/* Buyer · Rescue listing (F11 R1–R4): condition disclosure, rescue and usual price, sell-by countdown, quantity,
   handling notes, pickup window, the farmer's food-safety confirmation. Fixed price, no quoting (BR-RSC-02).
   States: default, sold out, expired. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { PriceCut, SellBy } from '@/components/group';
import { RESCUE } from '@/data/group';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, Kv, Rise, Row, T, TextLink, Verified } from '@/ui/kit';
import { Photo, Stepper, Who } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function RescueScreen() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const r = RESCUE.find(x => x.id === id) ?? RESCUE[0];
  const [state] = useScreenState('/buyer/rescue', 'Rescue listing', ['default', 'sold out', 'expired']);
  const gone = state !== 'default';
  const [qty, setQty] = useState(r.min * 2);
  const nav = useNav();
  const { toast } = useProto();

  return (
    <Screen footer={gone
      ? <Button title="See other rescue deals" onPress={() => nav.replace('/buyer/rescue-deals', 'default')} />
      : <Row gap={12}>
          <View style={{ flex: 1 }}><T v="xs" muted>{qty} {r.units} × {naira(r.price)}</T><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(qty * r.price)}</Text></View>
          <Button title="Buy now" onPress={() => nav.push(`/buyer/rescue-checkout?id=${r.id}&qty=${qty}`, 'pickup')} style={{ flex: 1.3 }} />
        </Row>}>
      <Stack.Screen options={{ title: '' }} />
      <Rise>
        <View style={{ opacity: gone ? 0.5 : 1 }}>
          <Photo src={r.img} ratio={4 / 3} label={`${r.name}, real photo of this batch`} />
          <View style={{ position: 'absolute', top: 10, left: 10, flexDirection: 'row', gap: 6 }}><Badge tone="gold">Rescue</Badge>{!gone && <SellBy r={r} />}</View>
        </View>
        <T v="xs" muted style={{ marginTop: 6 }}>Real photo of this batch, taken today.</T>
      </Rise>

      <Rise i={1} style={{ gap: 6 }}>
        <Badge>{r.type}</Badge>
        <T v="h1">{r.name}</T>
        <PriceCut price={r.price} usual={r.usual} unit={r.unit} big />
      </Rise>

      {state === 'sold out' && <Rise i={2}><Alert tone="warn" icon="alert" title="Sold out">All {r.units} were bought. Farms post rescue deals often. Turn on alerts to hear first.</Alert></Rise>}
      {state === 'expired' && <Rise i={2}><Alert tone="danger" icon="clock" title="This deal has ended">It passed its sell-by date ({r.sellBy}) and can no longer be bought.</Alert></Rise>}

      <Rise i={3}>
        <Card style={{ borderColor: c.harvestFill, borderWidth: 1.5 }}>
          <Row gap={8}><Icon name="eye" size={18} color={c.harvest} /><T v="h3">Condition</T></Row>
          <T v="body">{r.condition}</T>
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="shield" size={16} color={c.ok} /><T v="small" color={c.ok} style={{ flex: 1 }}>The farmer confirmed this produce is safe to eat.</T></Row>
        </Card>
      </Rise>

      {!gone && (
        <Rise i={4}>
          <Card>
            <Kv rows={[['Left', `${r.left} ${r.units}`], ['Minimum', `${r.min} ${r.units}`], ['Sell by', r.sellBy], ['Pickup', r.window]]} />
            <View style={{ height: 1, backgroundColor: c.line }} />
            <Row between>
              <View style={{ flex: 1, gap: 2 }}><T v="label">Quantity</T><T v="xs" muted>Up to {r.left} {r.units}</T></View>
              <Stepper value={qty} onChange={v => setQty(Math.min(v, r.left))} min={r.min} step={r.min >= 5 ? 5 : 1} unit={r.units} label="Quantity" />
            </Row>
          </Card>
        </Rise>
      )}

      <Rise i={5}>
        <Card>
          <T v="h3">Handling</T>
          <T v="small" muted>{r.handling}</T>
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="info" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Rescue deals have a fixed price, so there is no quoting. Returns are not accepted for the condition described above.</T></Row>
        </Card>
      </Rise>

      <Rise i={6}>
        <Card onPress={() => nav.push('/buyer/storefront?farm=okafor', 'default')}>
          <Who initials={r.farmInitials} name={r.farm} sub={`${r.place} · ${r.km} away`} right={<T v="small" color={c.primaryInk} bold>Visit</T>} />
          <Verified />
        </Card>
      </Rise>
      <Row gap={6} style={{ justifyContent: 'center' }}><Icon name="flag" size={14} color={c.muted} /><TextLink title="Report this listing" onPress={() => toast('Thanks. Our team will check this listing today.')} /></Row>
    </Screen>
  );
}
