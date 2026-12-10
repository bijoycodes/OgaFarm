/* Buyer · Order status. Delivery orders (V2): progress, delivery code, driver, route, payment.
   Pickup orders (V1): pickup code and details. States: driver assigned, in transit, running late (estimate updated automatically), delivered,
   pickup order, confirming (payment), failed (payment). */
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Linking } from 'react-native';
import { DELIVERY as D, TRANSPORTERS } from '@/data/delivery';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { Alert, Button, Card, Empty, Kv, Rise, Row, Status, T, Timeline } from '@/ui/kit';
import { CodeCard, Route, Who } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { DisputeWindow, gatewayFee, PROVIDER } from '@/components/policy';

const ID = '/buyer/order';
const T_ = TRANSPORTERS.ike;

export default function Order() {
  const [state, setState] = useScreenState(ID, 'Order status', ['driver assigned', 'in transit', 'running late', 'delivered', 'pickup order', 'confirming', 'failed']);
  const nav = useNav();
  const { toast } = useProto();

  // Payment confirmation arrives a moment later
  useEffect(() => {
    if (state !== 'confirming') return;
    const t = setTimeout(() => { haptic.success(); setState('pickup order'); }, 3000);
    return () => clearTimeout(t);
  }, [state, setState]);

  if (state === 'confirming' || state === 'failed') return (
    <Screen>
      <Stack.Screen options={{ title: 'Order OGF-10421' }} />
      <Rise>{state === 'confirming'
        ? <Empty icon="clock" tone="warn" title="Confirming your payment">Your stock is held. We confirm the order as soon as Flutterwave confirms your payment.</Empty>
        : <Empty icon="alert" tone="danger" title="Payment failed" action={<Button title="Try again" onPress={() => nav.replace('/buyer/checkout', 'pickup')} />}>No money was taken and the stock was released. You can try again while the farmer still has stock.</Empty>}
      </Rise>
    </Screen>
  );

  if (state === 'pickup order') return (
    <Screen>
      <Stack.Screen options={{ title: 'Order OGF-10421' }} />
      <Rise><Alert tone="ok" icon="check" title="Order confirmed">Okafor Family Farm has your 20 kg of tomatoes. We will tell you when it is ready.</Alert></Rise>
      <Rise i={1}><CodeCard label="Your pickup code" code="4821" note="Check every item before you share the code. The farmer enters it to confirm pickup, and then you have 48 hours to report a problem." /></Rise>
      <Rise i={2}>
        <Card>
          <T v="h3">Pickup details</T>
          <Kv rows={[['Where', 'Farm gate, Issele-Uku'], ['When', 'Mon–Sat, 7am–5pm'], ['Farmer', 'Emeka Okafor'], ['Paid', `${naira(7000 + gatewayFee(7000))} (incl. ${naira(gatewayFee(7000))} gateway fee)`]]} />
          <Row gap={10}>
            <Button title="Directions" icon="map" variant="secondary" small onPress={() => toast('Opens directions in maps')} style={{ flex: 1 }} />
            <Button title="Call farmer" icon="phone" variant="soft" small onPress={() => Linking.openURL('tel:+2348031234567').catch(() => toast('Calls +234 803 123 4567'))} style={{ flex: 1 }} />
          </Row>
        </Card>
      </Rise>
    </Screen>
  );

  const late = state === 'running late';
  const step = late ? 1 : ['driver assigned', 'in transit', 'delivered'].indexOf(state);
  const steps: [string, string?][] = [['Paid', 'Today, 11:52 am'], ['Transporter assigned', '11:58 am'], ['Picked up at the farm', step >= 1 ? '12:41 pm' : 'Expected 12:30 pm'], ['On the way', step >= 1 ? '12:45 pm' : ''], ...(late ? [['Running late', 'New estimate 4:15 pm · updated automatically at 3:30 pm']] as [string, string][] : []), ['Delivered', step >= 2 ? '3:12 pm' : late ? 'Expected by 4:15 pm' : 'Expected by 3:30 pm']];
  return (
    <Screen>
      <Stack.Screen options={{ title: `Order ${D.id}` }} />
      <Rise style={{ gap: 6 }}>
        <Row gap={8}><T v="h2">{D.item}</T></Row>
        <Row gap={8}><Status s={late ? 'Running late' : ['Assigned', 'In transit', 'Delivered'][step]} /><T v="small" muted>{D.qty} · from {D.farm}</T></Row>
      </Rise>
      <Rise i={1}>
        {step === 0 && <Alert tone="ok" icon="check" title="Paid. Ike Haulage is collecting your order">Sunday will pick up at the farm around 12:30 pm and deliver by 3:30 pm.</Alert>}
        {late && <Alert tone="warn" icon="clock" title="Running late · new estimate 4:15 pm">The delivery time of 3:30 pm has passed, so we updated your order automatically and asked the driver for a reason. Pickup and delivery times are recorded when the codes are entered.</Alert>}
        {step === 1 && !late && <Alert tone="info" icon="truck" title="On the way · expected by 3:30 pm">Updates come from the driver. Check your order when it arrives, before you give your code.</Alert>}
        {step === 2 && <Alert tone="ok" icon="check" title="Delivered at 3:12 pm">You confirmed 60 kg in good condition. If you find a problem, you can still report it from this order.</Alert>}
      </Rise>

      <Rise i={2}>
        {step < 2
          ? <CodeCard label="Your delivery code" code={D.code} note="Check every item before you share the code. The driver cannot confirm delivery without it.">
              {step === 1 && <Button title="My order has arrived" onPress={() => nav.push('/buyer/receive', 'default')} />}
            </CodeCard>
          : <Card>
              <DisputeWindow />
              <T v="h3">What’s next</T>
              <Button title="Leave a review" icon="star" onPress={() => nav.push('/buyer/review', 'default')} />
              <Button title="Report a problem" icon="flag" variant="secondary" onPress={() => nav.push('/buyer/receive', 'issue')} />
            </Card>}
      </Rise>

      <Rise i={3}><Card><T v="h3">Progress</T><Timeline steps={steps} done={step === 0 ? 2 : step === 1 ? 4 : 5} /></Card></Rise>

      <Rise i={4}>
        <Card>
          <T v="h3">Driver</T>
          <Who initials={T_.initials} name={T_.person} sub={`${T_.name} · ${T_.vehicle} · ${T_.plate}`} verified={T_.verified} />
          <Button title="Call driver" icon="phone" variant="soft" onPress={() => Linking.openURL(`tel:${T_.phone}`).catch(() => toast('Calls +234 802 441 9087'))} />
        </Card>
      </Rise>

      <Rise i={5}><Card><T v="h3">Route · {D.distance}</T><Route from={`${D.farm} · ${D.pickup}`} to={D.dropFull} /></Card></Rise>

      <Rise i={6}><Card><T v="h3">Payment</T><Kv rows={[['Produce', naira(D.subtotal)], ['Delivery', naira(D.fee)], ['Gateway fee', naira(gatewayFee(D.subtotal + D.fee))], ['Total paid', naira(D.subtotal + D.fee + gatewayFee(D.subtotal + D.fee))]]} /><T v="xs" muted>Paid through {PROVIDER}. The farm and the transporter are paid 48 hours after delivery if you report no problem.</T></Card></Rise>
    </Screen>
  );
}
