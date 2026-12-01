/* Supplier · Enquiries and buying requests: to answer, sent, accepted. Each opens the quote reply.
   States: default, empty. */
import { useState } from 'react';
import { View } from 'react-native';
import { Seg } from '@/components/supplier';
import { SUPPLIER_INBOX } from '@/data/supplier';
import { useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Badge, Card, Empty, Rise, Row, Status, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

type Tab = 'To answer' | 'Sent' | 'Accepted';
const IN: Record<Tab, (s: string) => boolean> = { 'To answer': s => s === 'New', Sent: s => s === 'Quote sent' || s === 'Not chosen', Accepted: s => s === 'Accepted' };

export default function Quotes() {
  const { c } = useTheme();
  const [state] = useScreenState('/supplier/quotes', 'Enquiries and requests', ['default', 'empty']);
  const [tab, setTab] = useState<Tab>('To answer');
  const nav = useNav();
  const list = SUPPLIER_INBOX.filter(x => IN[tab](x.status));
  return (
    <Screen tabs refresh header={<TabHeader role="supplier" title="Quotes" subtitle="Enquiries about your inputs, and buying requests that match your catalogue." />}>
      {state === 'empty' ? (
        <Rise><Empty icon="doc" title="Nothing to answer">Enquiries from buyers and matching buying requests appear here. Keep your stock confirmed to be matched first.</Empty></Rise>
      ) : <>
        <Seg items={(Object.keys(IN) as Tab[]).map(t => [t, SUPPLIER_INBOX.filter(x => IN[t](x.status)).length])} value={tab} onChange={setTab} />
        {list.map((x, i) => (
          <Rise key={x.id} i={i}>
            <Card onPress={() => { if (x.status === 'Accepted' && !x.paid) return; nav.push(x.status === 'Accepted' ? '/supplier/orders' : '/supplier/respond', x.state); }}>
              <Row between>
                <Row gap={8}>
                  <View style={{ width: 28, height: 28, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: x.urgent ? c.warnBg : c.sunken }}>
                    <Icon name={x.kind === 'Enquiry' ? 'chat' : 'sparkle'} size={15} color={x.urgent ? c.warn : c.ink2} />
                  </View>
                  <T v="xs" muted>{x.kind} · {x.id}</T>
                </Row>
                <Status s={x.status === 'Accepted' ? (x.paid ? 'Paid · prepare order' : 'Waiting for payment') : x.status} />
              </Row>
              <View style={{ gap: 2 }}>
                <T v="label">{x.qty} · {x.item}</T>
                <T v="xs" muted>{x.who} · {x.whoSub}</T>
              </View>
              <Row between>
                <Row gap={6}>{x.urgent && <Badge tone="warn" icon="clock">Urgent</Badge>}<T v="xs" muted>{x.when}</T></Row>
                <Row gap={4}><T v="small" color={c.primaryInk} bold>{x.status === 'New' ? 'Reply with a quote' : x.status === 'Accepted' ? (x.paid ? 'Open order' : 'Do not prepare until paid') : 'View'}</T><Icon name="chev" size={14} color={c.primaryInk} /></Row>
              </Row>
            </Card>
          </Rise>
        ))}
        {tab === 'To answer' && <T v="xs" muted center>Urgent requests go to the 3 best-matched sellers first. Reply quickly to stay at the top.</T>}
      </>}
    </Screen>
  );
}
