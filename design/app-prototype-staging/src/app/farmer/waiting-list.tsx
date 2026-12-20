/* Farmer · Waiting list (F24, client reply 8): buyers who want a product that is sold out, seasonal or expected soon,
   in the order they joined. "Tell them it is ready" notifies them; they then order and pay as usual. No stock is reserved.
   States: default, buyers told, empty. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { WAITING } from '@/data/farmer';
import { PRODUCTS } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Alert, Badge, Button, Card, Empty, Rise, Row, Status, T } from '@/ui/kit';
import { Photo } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function WaitingList() {
  const { c } = useTheme();
  const [state] = useScreenState('/farmer/waiting-list', 'Waiting list', ['default', 'buyers told', 'empty']);
  const [told, setTold] = useState<string[]>([]);
  const nav = useNav();
  const { toast } = useProto();
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Waiting list' }} />
      {state === 'empty' ? (
        <Rise><Empty icon="clock" title="Nobody is waiting yet" action={<Button title="See my listings" onPress={() => nav.replace('/farmer/listings', 'default')} />}>Buyers can join when a product is sold out, seasonal or expected soon.</Empty></Rise>
      ) : <>
        <Rise style={{ gap: 4 }}>
          <T v="h1">Buyers waiting</T>
          <T v="small" muted>In the order they joined. Waiting does not reserve stock and is not an order.</T>
        </Rise>
        {WAITING.map((w, i) => {
          const p = PRODUCTS.find(x => x.id === w.product)!;
          const done = told.includes(w.product) || (state === 'buyers told' && i === 0);
          return (
            <Rise key={w.product} i={i + 1}>
              <Card>
                <Row gap={12}>
                  <Photo src={p.img} ratio={1} style={{ width: 56 }} />
                  <View style={{ flex: 1, gap: 4 }}><T v="h3">{p.name}</T><Row gap={6} wrap><Status s={w.note} /><Badge tone="neutral" icon="users">{`${w.buyers.length} waiting`}</Badge></Row></View>
                </Row>
                {w.buyers.map((b, n) => (
                  <Row key={b.joined} gap={12} style={{ alignItems: 'flex-start', paddingTop: 10, borderTopWidth: 1, borderTopColor: c.line }}>
                    <T v="label" muted>{n + 1}</T>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Row between gap={8}><T v="label">{b.qty}</T><T v="xs" muted>Joined {b.joined}</T></Row>
                      <T v="small" muted>{b.who}, {b.place}</T>
                      <T v="small" muted>{b.need} · {b.how}</T>
                    </View>
                  </Row>
                ))}
                {done
                  ? <Alert tone="ok" icon="check" title={w.buyers.length === 1 ? 'The buyer was told' : `${w.buyers.length} buyers were told`}>They can order now. Stock goes to whoever orders and pays first.</Alert>
                  : <Button title="Tell them it is ready" icon="bell" onPress={() => { haptic.success(); setTold(v => [...v, w.product]); toast('Buyers notified'); }} />}
                <Button title="Update stock" variant="secondary" onPress={() => nav.push(`/farmer/stock?id=${p.id}`)} />
              </Card>
            </Rise>
          );
        })}
      </>}
    </Screen>
  );
}
