/* Buyer · Group orders (F10): groups you organise or joined, open groups near you, start a group.
   Each member pays their own share (BR-PAY-07). States: default, empty. */
import { useState } from 'react';
import { View } from 'react-native';
import { GroupCard } from '@/components/group';
import { Seg } from '@/components/supplier';
import { MY_GROUPS, NEAR_GROUPS } from '@/data/group';
import { naira } from '@/data/sample';
import { useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Badge, Button, Card, Empty, IconButton, Rise, Row, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

const DONE = ['Completed', 'Cancelled'];

export default function Groups() {
  const { c } = useTheme();
  const [state] = useScreenState('/buyer/groups', 'Group orders', ['default', 'empty']);
  const [tab, setTab] = useState<'Active' | 'Past'>('Active');
  const nav = useNav();
  const start = () => nav.push('/buyer/group-new', 'default');
  const list = MY_GROUPS.filter(g => (tab === 'Past') === DONE.includes(g.status));
  const empty = state === 'empty';

  return (
    <Screen tabs refresh header={<TabHeader role="buyer" title="Group orders" subtitle="Buy together at a lower price. Everyone pays their own share."
      right={<IconButton icon="plus" label="Start a group order" onPress={start} />} />}>
      {empty ? (
        <Rise>
          <Empty icon="users" title="No group orders yet" action={<Button title="Start a group order" icon="plus" onPress={start} />}>
            Gather at least 4 people, family, neighbours or staff, and the farm gives you a lower price. Everyone pays their own share. Nobody collects money for others.
          </Empty>
        </Rise>
      ) : <>
        <Seg items={(['Active', 'Past'] as const).map(t => [t, MY_GROUPS.filter(g => (t === 'Past') === DONE.includes(g.status)).length] as ['Active' | 'Past', number])} value={tab} onChange={setTab} />
        {list.map((g, i) => <Rise key={g.id} i={i}><GroupCard g={g} onPress={() => nav.push('/buyer/group', g.state)} /></Rise>)}
      </>}

      <Rise i={3} style={{ gap: 10 }}>
        <Row between><T v="h3">Open groups near you</T><T v="xs" muted>Asaba</T></Row>
        {NEAR_GROUPS.map(g => (
          <GroupCard key={g.id} g={g} onPress={() => nav.push('/buyer/group', 'invite')}
            right={<Badge tone="gold">{naira(g.price)} / {g.unit}</Badge>} />
        ))}
      </Rise>

      <Rise i={4}>
        <Card tone="sunken">
          <T v="h3">How group buying works</T>
          {[['users', 'Start a group for 4 or more people, or join one'], ['shield', 'The farm sets the group price and approves the pickup point'], ['lock', 'Each person pays their own share. Money is held until the group is full'], ['coins', 'If the group does not fill by the deadline, everyone is refunded']].map(([icon, text]) => (
            <Row key={text} gap={10} style={{ alignItems: 'flex-start' }}>
              <View style={{ width: 28, height: 28, borderRadius: radius.sm, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon as 'users'} size={15} color={c.primaryInk} /></View>
              <T v="small" style={{ flex: 1 }}>{text}</T>
            </Row>
          ))}
        </Card>
      </Rise>
      {!empty && <Button title="Start a group order" icon="plus" variant="secondary" onPress={start} />}
    </Screen>
  );
}
