/* Farmer · Market details (F15 R1, R3): type, market days, products, address and directions, contact (phone only
   with that person's consent, BR-MKT-02), last checked; report inaccurate entry or suggest a correction.
   States: default, needs updating, reported. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { MARKETS, MARKET_TYPES } from '@/data/v5';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, Kv, Rise, Row, Status, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';

export default function Market() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [state, setState] = useScreenState('/farmer/market', 'Market', ['default', 'needs updating', 'reported']);
  const m0 = MARKETS.find(x => x.id === id) ?? MARKETS[0];
  const m = state === 'needs updating' && m0.status !== 'Needs updating' ? MARKETS[2] : m0;
  const nav = useNav();
  const { toast } = useProto();
  const icon = MARKET_TYPES.find(x => x[0] === m.type)?.[1] ?? 'store';

  return (
    <Screen footer={<Row gap={10}>
      <Button title="Report a problem" icon="flag" variant="secondary" disabled={state === 'reported'} onPress={() => { haptic.success(); setState('reported'); }} style={{ flex: 1 }} />
      <Button title="Directions" icon="map" onPress={() => toast('Opening maps…')} style={{ flex: 1 }} />
    </Row>}>
      <Stack.Screen options={{ title: '' }} />
      <Rise>
        <Row gap={14} style={{ alignItems: 'flex-start' }}>
          <View style={{ width: 56, height: 56, borderRadius: radius.lg, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={28} color={c.primaryInk} /></View>
          <View style={{ flex: 1, gap: 4 }}><T v="h2">{m.name}</T><Row gap={6} wrap><Status s={m.status} /><Badge>{m.type}</Badge></Row></View>
        </Row>
      </Rise>
      {m.status === 'Needs updating' && <Rise i={1}><Alert tone="warn" icon="alert" title="Details may be out of date">{m.updated}. Check before you travel, and tell us if you know.</Alert></Rise>}
      {state === 'reported' && <Rise i={1}><Alert tone="ok" icon="check" title="Thanks for the report">Our team checks it within a week. The listing stays up meanwhile with a warning.</Alert></Rise>}
      <Rise i={2}>
        <Card>
          <Kv rows={[['Market days', m.days], ['Town', `${m.town} · ${m.km}`], ['Address', m.address], ['Last checked', m.updated]]} />
        </Card>
      </Rise>
      <Rise i={3}>
        <Card>
          <T v="h3">Sold here</T>
          <Row gap={6} wrap>{m.products.map(p => <Badge key={p}>{p}</Badge>)}</Row>
        </Card>
      </Rise>
      <Rise i={4}>
        <Card>
          <T v="h3">Contact</T>
          {m.phone ? <>
            <Row gap={10}><Icon name="user" size={18} color={c.ink2} /><T v="small" style={{ flex: 1 }}>{m.contact}</T></Row>
            <Button title={`Call +234 ${m.phone}`} icon="phone" variant="soft" small onPress={() => toast('Calling…')} />
            <T v="xs" muted>Shared with their permission.</T>
          </> : <T v="small" muted>No public contact. Phone numbers are only shown when the person agrees.</T>}
        </Card>
      </Rise>
      <Button title="Suggest a correction" icon="edit" variant="ghost" onPress={() => nav.push('/farmer/market-suggest', 'default')} />
      <T v="xs" muted center>A market listing is not a buyer and does not promise any sale.</T>
    </Screen>
  );
}
