/* Farmer · Local market directory (F15): markets near you by type, market days, status; suggest a market;
   alerts for new markets in an area. A listing is not a confirmed buyer (BR-MKT-03). States: default, empty. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { MarketCard } from '@/components/v5';
import { MARKET_TYPES, MARKETS } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { space } from '@/theme/tokens';
import { Alert, Button, Chip, Empty, Rise, Row, SwitchCard, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';

export default function Markets() {
  const [state] = useScreenState('/farmer/markets', 'Local markets', ['default', 'empty']);
  const [type, setType] = useState('All');
  const [alerts, setAlerts] = useState(true);
  const nav = useNav();
  const suggest = () => nav.push('/farmer/market-suggest', 'default');
  const list = MARKETS.filter(m => type === 'All' || m.type === type);
  const icon = (t: string) => MARKET_TYPES.find(x => x[0] === t)?.[1] ?? 'store';
  return (
    <Screen footer={<Button title="Suggest a market" icon="plus" variant="secondary" onPress={suggest} />}>
      <Stack.Screen options={{ title: 'Local markets' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Markets near you</T><T v="small" muted>Where to sell, buy inputs or find buyers. Added by farmers, checked by our team.</T></Rise>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ paddingHorizontal: space[4], gap: 8 }} accessibilityLabel="Market type">
        <Chip label="All" on={type === 'All'} onPress={() => setType('All')} />
        {MARKET_TYPES.map(([t, ic]) => <Chip key={t} label={t} icon={ic} on={type === t} onPress={() => setType(t)} />)}
      </ScrollView>
      {state === 'empty' || list.length === 0 ? (
        <Rise><Empty icon="map" title="No markets listed here yet" action={<Button title="Suggest the first one" icon="plus" onPress={suggest} />}>You know your area best. Suggest a market and we check it within a week.</Empty></Rise>
      ) : <>
        <Row between><T v="small" muted>{list.length} markets · within 50 km of Issele-Uku</T></Row>
        {list.map((m, i) => <Rise key={m.id} i={i}><MarketCard m={m} icon={icon(m.type)} onPress={() => nav.push(`/farmer/market?id=${m.id}`, m.status === 'Needs updating' ? 'needs updating' : 'default')} /></Rise>)}
      </>}
      <SwitchCard label="Tell me about new markets" on={alerts} onChange={v => { haptic.select(); setAlerts(v); }} onText="Within 50 km, when verified" offText="Off" />
      <Alert tone="info" icon="info">A market listing is a place, not a buyer. It does not promise any sale.</Alert>
    </Screen>
  );
}
