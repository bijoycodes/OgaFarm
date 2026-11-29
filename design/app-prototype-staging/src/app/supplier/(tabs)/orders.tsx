/* Supplier · Orders: orders created from accepted quotes or direct purchases. States: default, empty. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Seg } from '@/components/supplier';
import { naira } from '@/data/sample';
import { SUPPLIER_ORDERS } from '@/data/supplier';
import { useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Card, Empty, Rise, Row, Status, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

const DONE = ['Delivered', 'Collected'];

export default function SupplierOrders() {
  const { c } = useTheme();
  const [state] = useScreenState('/supplier/orders', 'Supplier orders', ['default', 'empty']);
  const [tab, setTab] = useState<'Active' | 'Past'>('Active');
  const { toast } = useProto();
  const list = SUPPLIER_ORDERS.filter(o => (tab === 'Past') === DONE.includes(o.status));
  return (
    <Screen tabs refresh header={<TabHeader role="supplier" title="Orders" />}>
      {state === 'empty' ? (
        <Rise><Empty icon="receipt" title="No orders yet">When a buyer accepts your quote or buys from your catalogue, the order appears here.</Empty></Rise>
      ) : <>
        <Seg items={(['Active', 'Past'] as const).map(t => [t, SUPPLIER_ORDERS.filter(o => (t === 'Past') === DONE.includes(o.status)).length] as ['Active' | 'Past', number])} value={tab} onChange={setTab} />
        {list.map((o, i) => (
          <Rise key={o.id} i={i}>
            <Card onPress={() => toast('Opens the order: prepare, hand over and track, like farmer orders')}>
              <Row between>
                <Row gap={8}><Icon name={o.how === 'Delivery' ? 'truck' : 'pin'} size={16} color={c.muted} /><T v="xs" muted>{o.id} · {o.how} · {o.when}</T></Row>
                <Status s={o.status} />
              </Row>
              <View style={{ gap: 2 }}><T v="label">{o.qty} · {o.item}</T><T v="xs" muted>{o.buyer}</T></View>
              <Text style={{ fontFamily: fonts.display, fontSize: size.lg, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(o.total)}</Text>
            </Card>
          </Rise>
        ))}
      </>}
    </Screen>
  );
}
