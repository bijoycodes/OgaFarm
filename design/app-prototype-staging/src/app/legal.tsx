/* Legal pages (all roles): the list, and each policy's key points with version and effective date.
   States: index, then one per page (Terms, Privacy, Billing, …). */
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { LEGAL } from '@/data/legal';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Button, Card, Rise, Row, T } from '@/ui/kit';
import { ListCard, ListRow } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function Legal() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/legal', 'Legal', ['index', ...LEGAL.map(p => p.key)]);
  const nav = useNav();
  const { toast } = useProto();
  const page = LEGAL.find(p => p.key === state);

  if (!page) return (
    <Screen>
      <Stack.Screen options={{ title: 'Legal' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Policies</T><T v="small" muted>OgaFarm is owned and operated by Chatpliance Inc., Canada. Version 1.0.</T></Rise>
      <Rise i={1}>
        <ListCard>
          {LEGAL.map((p, i) => <ListRow key={p.key} first={i === 0} icon={p.icon} title={p.title} sub={`Version 1.0 · Effective ${p.effective}`} onPress={() => setState(p.key)} />)}
        </ListCard>
      </Rise>
    </Screen>
  );

  return (
    <Screen footer={<Button title="Read the full policy" icon="doc" variant="secondary" onPress={() => toast('Opens farmoga.com/legal in the browser')} />}>
      <Stack.Screen options={{ title: page.title }} />
      <Rise style={{ gap: 4 }}>
        <Row gap={10}><Icon name={page.icon} size={24} color={c.primaryInk} /><T v="h2" style={{ flex: 1 }}>{page.title}</T></Row>
        <T v="xs" muted>Chatpliance Inc. · Version 1.0 · Effective {page.effective}</T>
      </Rise>
      <Rise i={1}>
        <Card>
          <T v="eyebrow">Key points</T>
          {page.points.map(t => (
            <Row key={t} gap={10} style={{ alignItems: 'flex-start' }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 8, backgroundColor: c.primary }} />
              <T v="small" style={{ flex: 1 }}>{t}</T>
            </Row>
          ))}
        </Card>
      </Rise>
      <Rise i={2}><T v="xs" muted>This summary does not replace the full policy. Questions: info@farmoga.com · OgaFarm (Chatpliance Inc.), 1025 King Street East, Unit 107, Cambridge, Ontario N3H 3P5, Canada</T></Rise>
      <Button title="All policies" variant="ghost" onPress={() => nav.state('/legal', 'index')} />
    </Screen>
  );
}
