/* Buyer · Supplier quote (client reply 2): after an enquiry the supplier replies with a final price, stock and delivery
   terms. The buyer accepts and pays 100% up front, declines, or messages the supplier. Expired quotes cannot be paid.
   States: waiting, quoted, accepted and paid, expired, declined. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { InputTile } from '@/components/supplier';
import { PayBreakdown, withFee } from '@/components/policy';
import { naira } from '@/data/sample';
import { INPUTS, SUPPLIER, SUPPLIER_QUOTE } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Alert, Avatar, Badge, Button, Card, Empty, Kv, Rise, Row, Status, T, Timeline, Verified } from '@/ui/kit';
import { Choice, CodeCard } from '@/ui/market';
import { Screen } from '@/ui/screen';

const ID = '/buyer/supplier-quote';
const P = INPUTS[0]; // NPK 15-15-15, guide ₦38,500 per bag
const Q = SUPPLIER_QUOTE;

export default function SupplierQuote() {
  const { c } = useTheme();
  const [state, setState] = useScreenState(ID, 'Supplier quote', ['waiting', 'quoted', 'accepted and paid', 'expired', 'declined']);
  const nav = useNav();
  const { toast } = useProto();
  const [pickup, setPickup] = useState(false);
  const [busy, setBusy] = useState(false);
  const goods = Q.qty * Q.unitPrice;
  const due = withFee(goods + (pickup ? 0 : Q.delivery));
  const quoted = state === 'quoted', paid = state === 'accepted and paid', expired = state === 'expired', declined = state === 'declined';
  const steps: [string, string?][] = [['Enquiry sent', 'Mon 1 Dec, 9:10 am'], ['Quote received', state === 'waiting' ? 'Usually within 2 hours' : 'Mon 1 Dec, 10:25 am'], ['Accepted and paid', paid ? 'Mon 1 Dec, 11:02 am' : ''], ['Delivered with your code', '']];
  const pay = () => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('accepted and paid'); toast(`Paid. Order ${Q.order} created`); }, 1300); };

  const footer = quoted ? <>
      <Row between><View><T v="label">Total to pay</T><T v="xs" muted>100% up front · includes gateway fee</T></View><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(due)}</Text></Row>
      <Button title={`Accept and pay ${naira(due)}`} icon="lock" loading={busy} onPress={pay} />
      <Row gap={10}>
        <Button title="Decline" variant="secondary" onPress={() => { haptic.tap(); setState('declined'); toast('Quote declined. GreenGrow is told politely.'); }} style={{ flex: 1 }} />
        <Button title="Message" icon="chat" variant="secondary" onPress={() => nav.push('/message-thread', 'supplier quote')} style={{ flex: 1 }} />
      </Row>
    </>
    : paid ? <Button title="Message the supplier" icon="chat" variant="secondary" onPress={() => nav.push('/message-thread', 'supplier quote')} />
    : expired || declined ? <Button title="Ask for a new quote" onPress={() => nav.push(`/buyer/enquiry?id=${P.id}`, 'default')} />
    : <Button title="Message the supplier" icon="chat" variant="secondary" onPress={() => nav.push('/message-thread', 'supplier quote')} />;

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: Q.id }} />
      <Rise>
        <Card>
          <Row gap={12}>
            <Avatar initials={SUPPLIER.initials} size={44} />
            <View style={{ flex: 1, gap: 2 }}><Row gap={6} wrap><T v="label">{SUPPLIER.name}</T><Verified /></Row><T v="xs" muted>{SUPPLIER.place} · ★ {SUPPLIER.rating}</T></View>
            <Status s={state === 'waiting' ? 'Waiting' : quoted ? 'Quoted' : paid ? 'Paid' : expired ? 'Expired' : 'Declined'} />
          </Row>
          <Row gap={12}>
            <InputTile cat={P.cat} />
            <View style={{ flex: 1, gap: 2 }}><T v="label">{P.name}</T><T v="xs" muted>{P.brand} · {P.pack} · {Q.qty} bags</T></View>
          </Row>
        </Card>
      </Rise>

      {state === 'waiting' && <Rise i={1}><Empty icon="clock" title="Waiting for the supplier’s quote">GreenGrow usually replies within 2 hours with a final price, stock and delivery terms. You pay nothing until you accept.</Empty></Rise>}
      {expired && <Rise i={1}><Alert tone="warn" icon="clock" title="This quote expired on Thu 4 Dec, 6 pm">Prices and stock may have changed. Ask for a new quote. You were not charged.</Alert></Rise>}
      {declined && <Rise i={1}><Alert tone="info" icon="close" title="You declined this quote">GreenGrow was told. You were not charged.</Alert></Rise>}
      {paid && <>
        <Rise i={1}><Alert tone="ok" icon="check" title={`Paid · order ${Q.order} created`}>GreenGrow can now prepare your order. It was told only after your payment was confirmed.</Alert></Rise>
        <Rise i={2}><CodeCard label={pickup ? 'Your pickup code' : 'Your delivery code'} code={Q.code} note="Check every bag before you share the code. The order is complete only when the code is entered, then you have 48 hours to report a problem." /></Rise>
      </>}

      {state !== 'waiting' && <Rise i={3}>
        <Card>
          <Row between><T v="h3">The quote</T>{quoted && <Badge tone="warn" icon="clock">Expires {Q.expires}</Badge>}</Row>
          <Kv rows={[['Final price', `${naira(Q.unitPrice)} per bag`], ['Guide price was', `${naira(P.price)} per bag`], ['Quantity', `${Q.qty} bags`], ['Stock', 'Confirmed · 240 bags in stock'], ['Ready', Q.ready], ['Quote valid until', Q.expires]]} />
          <T v="small" muted>“Fresh stock from Indorama, sealed bags. We can deliver to Issele-Uku on Thursday.”</T>
        </Card>
      </Rise>}

      {(quoted || paid) && <Rise i={4} style={{ gap: 10 }}>
        <T v="h3">Delivery terms</T>
        <Choice icon="truck" on={!pickup} disabled={paid} onPress={() => setPickup(false)} title="Delivery by GreenGrow" sub={`To Okafor Family Farm, Issele-Uku · ${Q.ready} · ${naira(Q.delivery)}`} />
        <Choice icon="pin" on={pickup} disabled={paid} onPress={() => setPickup(true)} title="I will collect" sub={`${SUPPLIER.place} · free`} />
      </Rise>}

      {(quoted || paid) && <Rise i={5}>
        <PayBreakdown title={paid ? 'What you paid' : 'Summary'} items={[[`${Q.qty} bags × ${naira(Q.unitPrice)}`, goods]]} delivery={pickup ? 'pickup' : Q.delivery} recipient={SUPPLIER.name}
          terms="Full payment up front. Cancel free within 30 minutes of payment; after that, requests are reviewed. Wrong or damaged bags: report within 48 hours of delivery." />
      </Rise>}

      <Rise i={6}><Card><T v="h3">Progress</T><Timeline steps={steps} done={state === 'waiting' ? 1 : paid ? 3 : 2} /></Card></Rise>
    </Screen>
  );
}
