/* Goods Advisory & Regulatory Compliance (F39 Phase 1, client reply 6). Before asking for international transport:
   origin Nigeria, destination (Canada, UK, US), purpose, products, then official Nigeria export links and destination import links.
   Links only: no automatic check, and OgaFarm never says an item is allowed. The user ticks that this is not customs clearance,
   then requests a freight quote. Every shipment gets a product-specific review by the logistics provider.
   States: one per destination (Canada, United Kingdom, United States). */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { ADVISORY_PRODUCTS, DESTINATIONS, IMPORT_RULES, NIGERIA_EXPORT, NIGERIA_NOTE, ORIGIN, PURPOSES, type Link } from '@/data/advisory';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, CheckRow, Field, Input, Rise, Row, Stack as Col, T } from '@/ui/kit';
import { Choice, ListCard, ListRow } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const STATES = DESTINATIONS.map(d => d.value);

export default function GoodsAdvisory() {
  const { c } = useTheme();
  const nav = useNav();
  const { toast } = useProto();
  const [state, setState] = useScreenState('/goods-advisory', 'Goods advisory (shipping rules)', STATES);
  const dest = state;
  const rules = IMPORT_RULES[dest];
  const [purpose, setPurpose] = useState('personal');
  const [items, setItems] = useState(['Dried fish', 'Crayfish']);
  const [other, setOther] = useState('');
  const [ok, setOk] = useState(false);
  const needsOther = items.includes('Other (list the items)');
  const ready = ok && items.length > 0 && (!needsOther || !!other.trim());
  const open = (l: Link) => Linking.openURL(l.url).catch(() => toast(`Opens ${l.url}`));

  const links = (list: Link[]) => (
    <ListCard>
      {list.map((l, i) => <ListRow key={l.url} first={i === 0} icon="doc" title={l.name} sub={`${l.sub} · ${new URL(l.url).host}`} onPress={() => open(l)} />)}
    </ListCard>
  );

  return (
    <Screen keyboard footer={<>
      <Button title="Request a freight quote" icon="truck" disabled={!ready} onPress={() => nav.push('/buyer/rfq-new', 'default')} />
      <T v="xs" muted center>{ready ? 'The logistics provider reviews your items before accepting the shipment.' : [!items.length && 'choose your items', needsOther && !other.trim() && 'list the other items', !ok && 'tick the box'].filter(Boolean).join(', ').replace(/^./, m => m.toUpperCase()) + ' to continue.'}</T>
    </>}>
      <Stack.Screen options={{ title: 'Goods advisory' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">Check before you ship</T>
        <T v="small" muted>Understand the export and import rules before you ask for international transport. We link to the official sources so you can check them yourself.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <T v="h3">Your shipment</T>
          <Field label="Country of origin" hint="International shipping starts from Nigeria for now."><Select label="Country of origin" options={[ORIGIN]} value={ORIGIN.value} onChange={() => {}} disabled /></Field>
          <Field label="Destination country" required><Select label="Destination country" options={DESTINATIONS} value={dest} onChange={setState} /></Field>
          <Field label="Purpose of shipment" required>
            <Col gap={8}>{PURPOSES.map(p => <Choice key={p.value} on={purpose === p.value} onPress={() => setPurpose(p.value)} title={p.title} sub={p.sub} />)}</Col>
          </Field>
          <Field label="Agricultural products" required hint="Pick all that apply."><Select multiple label="Agricultural products" options={ADVISORY_PRODUCTS} value={items} onChange={setItems} placeholder="Choose products" /></Field>
          {needsOther && <Field label="Other items" required><Input value={other} onChangeText={setOther} placeholder="e.g. Garri, palm oil, ogbono" /></Field>}
        </Card>
      </Rise>

      <Rise i={2}><Alert tone="warn" icon="alert" title="Additional verification required">The rules depend on the product, its form (fresh, dried or frozen) and the purpose. A product-specific review by the logistics provider is required before the shipment is accepted.</Alert></Rise>

      <Rise i={3} style={{ gap: 10 }}>
        <T v="eyebrow">Nigeria export rules</T>
        <T v="small" muted>What Nigeria needs before goods leave the country. {NIGERIA_NOTE}</T>
        {links(NIGERIA_EXPORT)}
      </Rise>

      <Rise i={4} style={{ gap: 10 }}>
        <T v="eyebrow">{dest} import rules</T>
        <Card>
          <T v="small">{rules.who}</T>
          <Col gap={6}>{rules.notes.map(n => <Row key={n} gap={8} style={{ alignItems: 'flex-start' }}><Icon name="info" size={15} color={c.muted} /><T v="small" muted style={{ flex: 1 }}>{n}</T></Row>)}</Col>
        </Card>
        {links(rules.links)}
        {rules.gap?.[purpose as 'personal' | 'commercial'] && <Alert tone="warn" icon="info">{rules.gap[purpose as 'personal' | 'commercial']}</Alert>}
      </Rise>

      <Rise i={5} style={{ gap: 12 }}>
        <Alert tone="info" icon="route">For international shipments, check both the Nigerian export rules and the {dest} import rules, and confirm the requirements with the logistics provider before you ship.</Alert>
        <View style={{ paddingHorizontal: 2 }}>
          <CheckRow label="I understand that this preliminary information is not customs clearance or import authorisation, and that a product-specific review is required before the shipment is accepted." on={ok} onChange={setOk} />
        </View>
        <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="shield" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>OgaFarm provides preliminary guidance only and does not decide whether an item is allowed. Final acceptance depends on the regulations and the logistics provider's review.</T></Row>
      </Rise>
    </Screen>
  );
}
