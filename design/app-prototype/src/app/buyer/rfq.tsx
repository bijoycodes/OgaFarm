/* Buyer · Buying request and quote comparison (F09 R5, U11): compare on price, stock, ready date and transport,
   choose one, then create the order. Expired quotes cannot be accepted (BR-ORD-05). The buyer pays the gateway fee, no
   OgaFarm commission. Air cargo or international: pay is locked until the freight quote is confirmed (client reply §5).
   States: open, quoted, accepted, ordered, air cargo. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { naira } from '@/data/sample';
import { QUOTES_3120, type Quote } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Avatar, Badge, Button, Card, Chip, Divider, Empty, Kv, Rise, Row, Status, T, Timeline, Verified } from '@/ui/kit';
import { Screen } from '@/ui/screen';
import { gatewayFee, PayBreakdown } from '@/components/policy';

const SORTS = ['Best match', 'Lowest total', 'Earliest'] as const;
const FEE = gatewayFee(165000 + 12000); // payment gateway fee, paid by the buyer
const all = (q: Quote) => q.total + q.transportFee;
const DAY = (q: Quote) => ['Wed 3 Dec', 'Thu 4 Dec', 'Fri 5 Dec'].indexOf(q.ready);

function QuoteCard({ q, chosen, faded, onChoose }: { q: Quote; chosen?: boolean; faded?: boolean; onChoose?: () => void }) {
  const { c } = useTheme();
  const partial = q.stock.startsWith('Partial');
  return (
    <Card style={chosen ? { borderColor: c.primary, borderWidth: 2 } : faded ? { opacity: 0.55 } : undefined}>
      <Row gap={12}>
        <Avatar initials={q.initials} size={44} />
        <View style={{ flex: 1, gap: 2 }}>
          <Row gap={6} wrap><T v="label">{q.seller}</T><Verified /></Row>
          <T v="xs" muted>{q.place} · ★ {q.rating}</T>
        </View>
      </Row>
      {(q.tag || chosen || faded) && <Row gap={6} wrap>{chosen && <Badge tone="ok" icon="check">Accepted</Badge>}{faded && <Badge>Not chosen</Badge>}{q.tag && !faded && <Badge tone="gold">{q.tag}</Badge>}</Row>}
      <Row between style={{ alignItems: 'flex-end' }}>
        <View>
          <T v="xs" muted>Total with transport</T>
          <Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(all(q))}</Text>
        </View>
        <T v="small" muted>{naira(q.unitPrice)} / kg</T>
      </Row>
      <Divider />
      <Kv rows={[
        ['Stock', <Text key="s" style={{ fontFamily: fonts.bodyBold, fontSize: size.sm, color: partial ? c.warn : c.ok }}>{q.stock}</Text>],
        ['Goods', naira(q.total)], ['Transport', `${naira(q.transportFee)} · ${q.transport}`], ['Ready', q.ready]
      ]} />
      {q.note && <T v="small" muted>“{q.note}”</T>}
      <Row between>
        <Row gap={6}><Icon name="clock" size={14} color={q.expires.includes('tomorrow') ? c.warn : c.muted} /><T v="xs" muted>{q.expires}</T></Row>
        {onChoose && <Button title="Choose" small onPress={onChoose} />}
      </Row>
      {partial && onChoose && <T v="xs" muted>Covers 350 of 500 kg. You can post the rest as a new request.</T>}
    </Card>
  );
}

export default function Rfq() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/buyer/rfq', 'Buying request', ['open', 'quoted', 'accepted', 'ordered', 'air cargo']);
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Best match');
  const nav = useNav();
  const { toast } = useProto();
  const open = state === 'open', air = state === 'air cargo';
  const step = air ? 2 : ['open', 'quoted', 'accepted', 'ordered'].indexOf(state);
  const chosen = QUOTES_3120[0];
  const list = [...QUOTES_3120].sort((a, b) => sort === 'Lowest total' ? all(a) - all(b) : sort === 'Earliest' ? DAY(a) - DAY(b) : 0);
  const status = ['Open', 'Quoted', 'Accepted', 'Ordered'][step];

  const footer = state === 'quoted' ? undefined
    : air ? <><Button title="Pay · waiting for freight quote" icon="lock" disabled /><T v="xs" muted center>Unlocks when Skyline Cargo confirms the shipment and the freight price.</T></>
    : state === 'accepted' ? <Button title={`Create order · ${naira(all(chosen) + FEE)}`} icon="check" onPress={() => { haptic.success(); setState('ordered'); toast('Order OGF-10440 created'); }} />
    : state === 'ordered' ? <Button title="Track the order" onPress={() => nav.push('/buyer/order', 'confirmed')} />
    : <Row gap={10}><Button title="Edit" variant="secondary" icon="edit" onPress={() => nav.push('/buyer/rfq-new', 'default')} style={{ flex: 1 }} /><Button title="Close request" variant="ghost" onPress={() => { toast('Request closed. Sellers are told.'); nav.replace('/buyer/requests'); }} style={{ flex: 1 }} /></Row>;

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: 'RFQ-3120' }} />
      <Rise style={{ gap: 6 }}>
        <Row gap={8} wrap><Status s={status} /><T v="xs" muted>Posted 28 Nov · weekly</T></Row>
        <T v="h2">500 kg · Fresh tomatoes (Roma), grade A</T>
        <T v="small" muted>{air ? 'To Mama Ngozi Foods, London · air cargo · international' : 'To Mama Ngozi Kitchen, Asaba · within 24 hours · road · quotes by Fri 5 Dec'}</T>
      </Rise>

      {open && <>
        <Rise i={1}><Alert tone="info" icon="sparkle" title="Sent to 9 matching sellers">Verified farms with tomatoes in stock near Asaba. Quotes usually arrive within a few hours, and we notify you each time.</Alert></Rise>
        <Rise i={2}><Empty icon="doc" title="No quotes yet">You can edit the request until the first quote arrives.</Empty></Rise>
      </>}

      {state === 'quoted' && <>
        <Rise i={1}><T v="small" muted>3 quotes. Compare the total with transport, the stock and when it is ready. Choosing one does not charge you yet.</T></Rise>
        <Row gap={8} wrap>{SORTS.map(s => <Chip key={s} label={s} on={sort === s} onPress={() => setSort(s)} />)}</Row>
        {list.map((q, i) => (
          <Rise key={q.seller} i={i + 2}>
            <QuoteCard q={q} onChoose={() => { haptic.success(); setState('accepted'); toast(`You chose ${q.seller}`); }} />
          </Rise>
        ))}
      </>}

      {air && <>
        <Rise i={1}><Alert tone="warn" icon="clock" title="Waiting for the logistics provider">Skyline Cargo is checking that 500 kg of fresh tomatoes can fly Asaba → London, and is pricing the freight. Usually 1–2 business days. You cannot pay until both are confirmed.</Alert></Rise>
        <Rise i={3}><Card><T v="h3">International shipment</T><Kv rows={[['Seller', 'Okafor Family Farm · accepted'], ['Goods', naira(chosen.total)], ['Air freight', 'Skyline Cargo · quote pending'], ['Shipment allowed', 'Checking'], ['Freight quote', 'Waiting'], ['Customs and duties', 'Shown with the freight quote']]} /><Button title="Check the shipping rules" icon="route" variant="secondary" small onPress={() => nav.push('/goods-advisory', 'United Kingdom')} /></Card></Rise>
      </>}

      {(state === 'accepted' || state === 'ordered') && <>
        {state === 'accepted'
          ? <Rise i={1}><Alert tone="ok" icon="check" title="Quote accepted">Okafor Family Farm can now see your name and phone. The other sellers are told politely. Create the order to pay and lock in the stock.</Alert></Rise>
          : <Rise i={1}><Alert tone="ok" icon="receipt" title="Order OGF-10440 created">Paid securely. The farm prepares your tomatoes for Thu 4 Dec, and Ike Haulage delivers.</Alert></Rise>}
        <Rise i={2}><QuoteCard q={chosen} chosen /></Rise>
        <Rise i={3}>
          <PayBreakdown title="Order summary" items={[['500 kg × ₦330', chosen.total]]} delivery={chosen.transportFee} recipient="Okafor Family Farm (goods) and Ike Haulage (transport)" />
          <Row gap={8} style={{ paddingTop: 8 }}><Icon name="swap" size={14} color={c.muted} /><T v="xs" muted>Weekly: we remind you each Monday to repeat this order.</T></Row>
        </Rise>
        {QUOTES_3120.slice(1).map((q, i) => <Rise key={q.seller} i={4 + i}><QuoteCard q={q} faded /></Rise>)}
      </>}

      <Rise i={8}>
        <Card>
          <T v="h3">Progress</T>
          <Timeline steps={[['Posted', '28 Nov'], ['Quotes received', step >= 1 ? '3 quotes' : 'Waiting'], ['Quote accepted', step >= 2 ? 'Okafor Family Farm' : ''], ['Order created', step >= 3 ? 'OGF-10440' : '']]} done={step + 1} />
        </Card>
      </Rise>
      <View style={{ height: 4, borderRadius: radius.sm }} />
    </Screen>
  );
}
