/* Buyer · Product: swipeable photos, price, stock facts, quantity, pickup or delivery, the farm, Buy now bar.
   Condition, storage, defects and shelf life (Product safety §4), What Verified means, and Report this product.
   States: default, sold out (join the waiting list with a quantity and date; no stock is reserved), on the waiting list. */
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { FARMS, naira, PRODUCTS, qtyText, unitFor } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size, space } from '@/theme/tokens';
import { Alert, Badge, Button, Card, Field, IconButton, Kv, Rise, Row, Status, T } from '@/ui/kit';
import { Stepper, Who, shareLink } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';
import { ReportSheet, VerifiedInfo } from '@/components/policy';
import { TextLink } from '@/ui/kit';

const ABOUT: Record<string, string> = {
  crop: 'Picked to order and sorted by size. Packed in reusable crates (crate deposit refunded on return).',
  animal: 'Collected daily from healthy, vaccinated layers. Packed in 30-egg crates.',
  bulk: 'Dried, cleaned and bagged at the farm. Weight checked on a calibrated scale before pickup.',
  fish: 'Pond-raised and sold live. Weighed in front of you; cleaning on request.'
};
const FACTS: Record<string, [string, string][]> = {
  crop: [['Condition', 'Fresh, mixed sizes'], ['Storage', 'Shade, ventilated'], ['Known defects', 'A few small skin marks'], ['Shelf life', '5–7 days after pickup']],
  animal: [['Condition', 'Fresh, graded'], ['Storage', 'Cool, dry place'], ['Known defects', 'None'], ['Shelf life', '3 weeks from laying']],
  bulk: [['Condition', 'Processed and packed'], ['Storage', 'Cool, dry place'], ['Known defects', 'None'], ['Expiry', 'Aug 2027'], ['NAFDAC no.', '01-8840']],
  fish: [['Condition', 'Live'], ['Storage', 'Live, in water'], ['Known defects', 'None'], ['Shelf life', 'Cook or chill within 4 hours of slaughter']]
};
const CROPS = [{ left: '50%', top: '50%' }, { left: '15%', top: '30%' }, { left: '85%', top: '70%' }, { left: '50%', top: '95%' }] as const;

const WAIT_DATES = ['As soon as it is ready', 'Within 2 weeks', 'Within 1 month', 'Within 3 months', 'Next harvest season'];

export default function ProductScreen() {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const p = PRODUCTS.find(x => x.id === id) ?? PRODUCTS[0], f = FARMS[p.farm];
  const [state, setState] = useScreenState('/buyer/product', 'Product', ['default', 'sold out', 'on the waiting list']);
  const joined = state === 'on the waiting list', out = state === 'sold out' || joined;
  const later = !out && (p.status === 'Expected soon' || p.status === 'Seasonal'); // can be ordered ahead by waiting
  const [early, setEarly] = useState(false);
  const joining = (out && !joined) || (later && early);
  const [want, setWant] = useState(p.min * 5);
  const [need, setNeed] = useState(WAIT_DATES[1]);
  const [how, setHow] = useState('Either');
  const [qty, setQty] = useState(p.min);
  const [report, setReport] = useState(false);
  const [slide, setSlide] = useState(0);
  const nav = useNav();
  const { toast } = useProto();
  const share = () => shareLink(`${p.name} from ${f.name} on OgaFarm`, `https://farmoga.com/product/${p.id}`, toast);
  // Each photo is exactly as wide as its box (measured), so swiping lands on whole photos at any screen size
  const [photoW, setPhotoW] = useState(Math.min(width, 720) - space[4] * 2);

  return (
    <>
      <Stack.Screen options={{ title: '', headerRight: () => <IconButton icon="share" label="Share product" onPress={share} /> }} />
      <Screen footer={joined
        ? <Button title="Leave the waiting list" variant="secondary" onPress={() => { setState('sold out'); toast('You left the waiting list'); }} />
        : joining
        ? <Button title="Join the waiting list" icon="bell" onPress={() => { setEarly(false); setState('on the waiting list'); toast('You are on the waiting list'); }} />
        : <Row gap={12}>
            <View style={{ flex: 1 }}><T v="xs" muted>{qtyText(qty, p.unit)} × {naira(p.price)}</T><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(qty * p.price)}</Text></View>
            <Button title="Buy now" onPress={() => nav.push(`/buyer/checkout?id=${p.id}&qty=${qty}`, 'pickup')} style={{ flex: 1.3 }} />
          </Row>}>
        {/* Photos: swipe left and right */}
        <Rise>
          <View onLayout={e => setPhotoW(Math.round(e.nativeEvent.layout.width))} style={{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.sunken }}>
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={e => setSlide(Math.round(e.nativeEvent.contentOffset.x / photoW))}
              accessibilityLabel={`Photos of ${p.name}, ${CROPS.length} photos`}>
              {CROPS.map((pos, i) => <Image key={i} source={p.img as never} contentFit="cover" contentPosition={pos} transition={300} style={{ width: photoW, aspectRatio: 4 / 3 }} accessibilityLabel={`${p.name}, photo ${i + 1}`} />)}
            </ScrollView>
            <View style={{ position: 'absolute', top: 12, left: 12 }}><Status s={out ? 'Sold out' : p.status} /></View>
            <View style={{ position: 'absolute', bottom: 10, alignSelf: 'center', flexDirection: 'row', gap: 6, padding: 6, borderRadius: radius.full, backgroundColor: 'rgba(0,0,0,0.35)' }}>
              {CROPS.map((_, i) => <View key={i} style={{ width: i === slide ? 16 : 6, height: 6, borderRadius: 3, backgroundColor: i === slide ? '#fff' : 'rgba(255,255,255,0.6)' }} />)}
            </View>
          </View>
        </Rise>

        <Rise i={1} style={{ gap: 6 }}>
          <Badge>{p.cat}</Badge>
          <T v="h1">{p.name}</T>
          <Text style={{ fontFamily: fonts.display, fontSize: size.x2, color: c.ink, fontVariant: ['tabular-nums'] }}>
            {naira(p.price)} <Text style={{ fontFamily: fonts.body, fontSize: size.md, color: c.muted }}>per {p.unit}</Text>
          </Text>
        </Rise>

        {out && !joined && <Rise i={2}><Alert tone="warn" icon="alert" title="Sold out for now">The farmer expects more on 30 Nov. Join the waiting list and we tell you when it is ready.</Alert></Rise>}
        {joined && (
          <Rise i={2}>
            <Card>
              <Alert tone="ok" icon="check" title="You are on the waiting list">You are number 3. We notify you when the farmer says stock is ready. Then you order and pay as usual.</Alert>
              <Kv rows={[['Quantity you want', qtyText(want, p.unit)], ['Needed', need], ['How you get it', how]]} />
              <T v="xs" muted>This does not reserve stock and you pay nothing now.</T>
            </Card>
          </Rise>
        )}
        {later && !early && <Rise i={2}><Alert tone="info" icon="calendar" title={p.status === 'Seasonal' ? 'Seasonal produce' : 'More is expected soon'} action={<TextLink title="Join the waiting list" onPress={() => setEarly(true)} />}>Need it later, or more than is available now? Tell the farmer how much you want and when.</Alert></Rise>}
        {joining && (
          <Rise i={2}>
            <Card>
              <T v="h3">Join the waiting list</T>
              <Row between>
                <View style={{ gap: 2, flex: 1 }}><T v="label">How much do you want?</T><T v="xs" muted>Minimum {qtyText(p.min, p.unit)}</T></View>
                <Stepper value={want} onChange={setWant} min={p.min} step={p.min >= 10 ? 5 : 1} unit={unitFor(p.unit, want)} label="Quantity you want" />
              </Row>
              <Field label="When do you need it?"><Select label="When do you need it?" options={WAIT_DATES} value={need} onChange={setNeed} /></Field>
              <Field label="How do you want to get it?"><Select label="How do you want to get it?" options={['Either', 'Pickup at the farm', 'Delivery']} value={how} onChange={setHow} /></Field>
              <T v="xs" muted>Joining is free. It does not reserve stock and is not an order. The farmer sees your buyer type and area, not your name or phone.</T>
            </Card>
          </Rise>
        )}
        {!out && !joining && (
          <Rise i={2}>
            <Card>
              <Kv rows={[['Available', p.qty], ['Minimum order', qtyText(p.min, p.unit)], ['Available until', '15 Dec 2026'], ['Stock confirmed', p.confirmed]]} />
              <View style={{ height: 1, backgroundColor: c.line }} />
              <Row between>
                <View style={{ gap: 2, flex: 1 }}><T v="label">Quantity</T><T v="xs" muted>Minimum {qtyText(p.min, p.unit)}</T></View>
                <Stepper value={qty} onChange={setQty} min={p.min} step={p.min >= 10 ? 5 : 1} unit={unitFor(p.unit, qty)} label="Quantity" />
              </Row>
            </Card>
          </Rise>
        )}

        <Rise i={3}><Alert tone="info" icon="truck" title="Pickup or delivery">Collect at the farm gate for free, or get it delivered by a verified transporter. Delivery is a separate line you pay, and you see the price before you pay.</Alert></Rise>

        <Rise i={4}>
          <Card onPress={() => nav.push(`/buyer/storefront?farm=${p.farm}`, 'default')}>
            <Who initials={f.initials} name={f.name} sub={`${f.place} · ★ ${f.rating} (${f.reviews})`} right={<T v="small" color={c.primaryInk} bold>Visit</T>} />
          </Card>
          {f.verified && <View style={{ paddingTop: 8 }}><VerifiedInfo /></View>}
        </Rise>

        <Rise i={5}>
          <Card>
            <T v="h3">About this product</T>
            <T v="small" muted>{ABOUT[p.kind]}</T>
            <Kv rows={FACTS[p.kind]} />
            <Row gap={10}>
              <Button title="Share" icon="share" variant="secondary" small onPress={share} style={{ flex: 1 }} />
              <Button title="Message" icon="chat" variant="secondary" small onPress={() => nav.push('/message-thread', 'default')} style={{ flex: 1 }} />
            </Row>
          </Card>
        </Rise>
        <Rise i={6}><Row gap={6} style={{ justifyContent: 'center' }}><TextLink title="Report this product" onPress={() => setReport(true)} /></Row></Rise>
        <ReportSheet visible={report} onClose={() => setReport(false)} what="product" />
      </Screen>
    </>
  );
}
