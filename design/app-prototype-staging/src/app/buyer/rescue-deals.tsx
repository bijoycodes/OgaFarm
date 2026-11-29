/* Buyer · Rescue deals (F11, S09): imperfect or urgent produce at a fixed lower price. Filter by type,
   soonest sell-by first. Listings disappear at their sell-by date (BR-RSC-03). States: default, empty. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { RescueCard } from '@/components/group';
import { RESCUE, RESCUE_TYPES } from '@/data/group';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { space } from '@/theme/tokens';
import { Alert, Button, Chip, Empty, Rise, Row, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';

export default function RescueDeals() {
  const [state] = useScreenState('/buyer/rescue-deals', 'Rescue deals', ['default', 'empty']);
  const [type, setType] = useState('All');
  const nav = useNav();
  const { toast } = useProto();
  const list = [...RESCUE].filter(r => type === 'All' || r.type === type).sort((a, b) => a.hoursLeft - b.hoursLeft);

  return (
    <Screen refresh>
      <Stack.Screen options={{ title: 'Rescue deals' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">Rescue deals</T>
        <T v="small" muted>Ripe, marked or odd-sized produce at a lower fixed price. Safe to eat, honestly described.</T>
      </Rise>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ paddingHorizontal: space[4], gap: 8 }} accessibilityLabel="Rescue type">
        <Chip label="All" on={type === 'All'} onPress={() => setType('All')} />
        {RESCUE_TYPES.map(([t, icon]) => <Chip key={t} label={t} icon={icon} on={type === t} onPress={() => setType(t)} />)}
      </ScrollView>

      {state === 'empty' ? (
        <Rise><Empty icon="leaf" title="No rescue deals near you right now" action={<Button title="Tell me about new deals" icon="bell" onPress={() => toast('We will tell you when a farm posts a rescue deal')} />}>Farms post these when produce must sell fast. They usually go within a day.</Empty></Rise>
      ) : <>
        <Row between><T v="small" muted>{list.length} deals · soonest first</T></Row>
        {list.map((r, i) => <Rise key={r.id} i={i}><RescueCard r={r} onPress={() => nav.push(`/buyer/rescue?id=${r.id}`, 'default')} /></Rise>)}
        <Alert tone="info" icon="shield">Every farmer confirms rescue produce is safe to eat. Unsafe or spoiled food is not allowed. Report a listing from its page.</Alert>
      </>}
    </Screen>
  );
}
