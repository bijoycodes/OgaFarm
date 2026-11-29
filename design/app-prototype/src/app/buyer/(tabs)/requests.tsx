/* Buyer · My buying requests (RFQs): active and done, the business profile card, post a new request.
   RFQ states: draft → open → quoted → accepted → ordered → closed (BR-ORD-05). States: default, empty, no business profile. */
import { useState } from 'react';
import { View } from 'react-native';
import { Seg } from '@/components/supplier';
import { BUYER_REQUESTS } from '@/data/supplier';
import { useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Badge, Button, Card, Empty, IconButton, Rise, Row, Status, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

const DONE = ['Ordered', 'Closed'];

export default function Requests() {
  const { c } = useTheme();
  const [state] = useScreenState('/buyer/requests', 'My buying requests', ['default', 'empty', 'no business profile']);
  const [tab, setTab] = useState<'Active' | 'Done'>('Active');
  const nav = useNav();
  const post = () => nav.push('/buyer/rfq-new', 'default');
  const list = BUYER_REQUESTS.filter(r => (tab === 'Done') === DONE.includes(r.status));
  const noProfile = state === 'no business profile';

  return (
    <Screen tabs refresh header={<TabHeader role="buyer" title="Buying requests" subtitle="Tell sellers what you need. Compare their quotes, then order."
      right={state === 'default' ? <IconButton icon="plus" label="Post a buying request" onPress={post} /> : undefined} />}>
      {noProfile ? <>
        <Rise>
          <Card tone="soft">
            <Row gap={12} style={{ alignItems: 'flex-start' }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><Icon name="briefcase" size={22} color={c.primaryInk} /></View>
              <View style={{ flex: 1, gap: 2 }}><T v="h3">Buying for a business?</T><T v="small" muted>Add your business type and a verified business email. Sellers see you as a verified business buyer and quote faster.</T></View>
            </Row>
            <Button title="Set up business buying" onPress={() => nav.push('/buyer/business-profile', 'default')} />
          </Card>
        </Rise>
        <Rise i={1}><Empty icon="doc" title="No buying requests yet" action={<Button title="Post a buying request" icon="plus" variant="secondary" onPress={post} />}>Anyone can post a request. A business profile is optional, but helps.</Empty></Rise>
      </> : state === 'empty' ? (
        <Rise><Empty icon="doc" title="No buying requests yet" action={<Button title="Post a buying request" icon="plus" onPress={post} />}>Need 500 kg of tomatoes every week, or 80 bags of feed? Post it once and matching sellers send you quotes.</Empty></Rise>
      ) : <>
        <Rise>
          <Card onPress={() => nav.push('/buyer/business-profile', 'saved')}>
            <Row gap={12}>
              <View style={{ width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}><Icon name="briefcase" size={20} color={c.primaryInk} /></View>
              <View style={{ flex: 1 }}><Row gap={6} wrap><T v="label">Mama Ngozi Kitchen</T><Badge tone="ok" icon="shield">Verified business</Badge></Row><T v="xs" muted>Restaurant or caterer · Asaba</T></View>
              <Icon name="chev" size={16} color={c.muted} />
            </Row>
          </Card>
        </Rise>
        <Seg items={(['Active', 'Done'] as const).map(t => [t, BUYER_REQUESTS.filter(r => (t === 'Done') === DONE.includes(r.status)).length] as ['Active' | 'Done', number])} value={tab} onChange={setTab} />
        {list.map((r, i) => (
          <Rise key={r.id} i={i}>
            <Card onPress={() => r.status === 'Draft' ? nav.push('/buyer/rfq-new', 'default') : nav.push('/buyer/rfq', r.state)}>
              <Row between><T v="xs" muted>{r.id} · {r.freq}</T><Status s={r.status} /></Row>
              <View style={{ gap: 2 }}><T v="label">{r.qty} · {r.item}</T><T v="xs" muted>To {r.dest}{r.deadline !== '—' ? ` · quotes by ${r.deadline}` : ''}</T></View>
              <Row between>
                <Row gap={6}>
                  {r.urgent && <Badge tone="warn" icon="clock">Urgent</Badge>}
                  {r.status === 'Quoted' && <Badge tone="gold">{r.quotes} quotes to compare</Badge>}
                  {r.status === 'Open' && <T v="xs" muted>Sent to 9 matching sellers</T>}
                  {r.status === 'Draft' && <T v="xs" muted>Not posted yet</T>}
                </Row>
                <Row gap={4}><T v="small" color={c.primaryInk} bold>{r.status === 'Quoted' ? 'Compare' : r.status === 'Draft' ? 'Finish' : 'View'}</T><Icon name="chev" size={14} color={c.primaryInk} /></Row>
              </Row>
            </Card>
          </Rise>
        ))}
        {tab === 'Active' && <Button title="Post a buying request" icon="plus" variant="secondary" onPress={post} />}
      </>}
    </Screen>
  );
}
