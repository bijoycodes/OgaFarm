/* Supplier · Orders: orders created from paid quotes or direct purchases. Opening an order shows the handover:
   pickup needs the buyer's code before it is complete; for delivery the transporter takes the code. States: default, empty, handover. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Seg } from '@/components/supplier';
import { naira } from '@/data/sample';
import { SUPPLIER_ORDERS } from '@/data/supplier';
import { useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Card, Empty, Kv, Rise, Row, Status, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';
import { Sheet } from '@/ui/pickers';
import { CodeCheck } from '@/components/policy';

const DONE = ['Delivered', 'Collected'];

export default function SupplierOrders() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/supplier/orders', 'Supplier orders', ['default', 'empty', 'handover']);
  const [tab, setTab] = useState<'Active' | 'Past'>('Active');
  const { toast } = useProto();
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const shown = open ?? (state === 'handover' ? 'OGF-10402' : null);
  const o = SUPPLIER_ORDERS.find(x => x.id === shown);
  const close = () => { setOpen(null); if (state === 'handover') setState('default'); };
  const list = SUPPLIER_ORDERS.filter(o => (tab === 'Past') === DONE.includes(o.status));
  return (
    <Screen tabs refresh header={<TabHeader role="supplier" title="Orders" />}>
      {state === 'empty' ? (
        <Rise><Empty icon="receipt" title="No orders yet">When a buyer accepts your quote or buys from your catalogue, the order appears here.</Empty></Rise>
      ) : <>
        <Seg items={(['Active', 'Past'] as const).map(t => [t, SUPPLIER_ORDERS.filter(o => (t === 'Past') === DONE.includes(o.status)).length] as ['Active' | 'Past', number])} value={tab} onChange={setTab} />
        {list.map((x, i) => (
          <Rise key={x.id} i={i}>
            <Card onPress={() => setOpen(x.id)}>
              <Row between>
                <Row gap={8}><Icon name={x.how === 'Delivery' ? 'truck' : 'pin'} size={16} color={c.muted} /><T v="xs" muted>{x.id} · {x.how} · {x.when}</T></Row>
                <Status s={done.includes(x.id) ? 'Collected' : x.status} />
              </Row>
              <View style={{ gap: 2 }}><T v="label">{x.qty} · {x.item}</T><T v="xs" muted>{x.buyer}</T></View>
              <Text style={{ fontFamily: fonts.display, fontSize: size.lg, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(x.total)}</Text>
            </Card>
          </Rise>
        ))}
      </>}
      <Sheet visible={!!o} onClose={close} title={o ? `Order ${o.id}` : ''} subtitle={o ? `${o.qty} · ${o.item} · ${o.buyer}` : undefined}>
        {o && <View style={{ gap: 12, padding: 16 }}>
          <Kv rows={[['Paid', `${naira(o.total)} · confirmed by provider`], ['How', o.how], ['You receive', naira(o.total)], ['Payout', '48 h after the buyer’s code, if no problem']]} />
          {done.includes(o.id) || DONE.includes(o.status) ? <Alert tone="ok" icon="check" title="Handed over">Confirmed with the buyer’s code. Payout follows in 48 hours if no problem is reported.</Alert>
            : o.how === 'Pickup' ? <CodeCheck label="Buyer’s pickup code" code="2650" onConfirmed={() => { setDone(d => [...d, o.id]); toast('Handover confirmed with the buyer’s code'); close(); }} />
            : <Alert tone="info" icon="truck" title="The transporter takes the code">Hand the goods to the verified driver. The order completes only when the buyer gives the driver their code at drop-off.</Alert>}
        </View>}
      </Sheet>
    </Screen>
  );
}
