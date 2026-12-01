/* Buyer · Supplier storefront (public /supplier/{slug}, F06 R1): banner, logo, about, verification, categories,
   catalogue with "Ask for a quote", share. States: default. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { InputRow } from '@/components/supplier';
import { PHOTOS } from '@/data/sample';
import { catIcon, INPUT_CATS, INPUTS, SUPPLIER, SUPPLIER_URL } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Avatar, Button, Card, Chip, Kv, Rise, Row, T, TextLink } from '@/ui/kit';
import { ReportSheet, VerifiedInfo } from '@/components/policy';
import { ListCard, Photo, shareLink } from '@/ui/market';
import { Screen } from '@/ui/screen';

const CATS = INPUT_CATS.filter(([cat]) => INPUTS.some(p => p.cat === cat)).map(([cat]) => cat);

export default function SupplierStore() {
  const { c } = useTheme();
  useScreenState('/buyer/supplier', 'Supplier storefront', ['default']);
  const [cat, setCat] = useState('All');
  const nav = useNav();
  const { toast } = useProto();
  const list = INPUTS.filter(p => cat === 'All' || p.cat === cat);
  const [report, setReport] = useState(false);
  const ask = (id: string) => nav.push(`/buyer/enquiry?id=${id}`, 'default');

  return (
    <Screen pad={false}>
      <Stack.Screen options={{ title: '', headerRight: () => <Button title="Share" icon="share" small variant="ghost" onPress={() => shareLink(`${SUPPLIER.name} on OgaFarm`, `https://${SUPPLIER_URL}`, toast)} /> }} />
      <Photo src={PHOTOS.market} ratio={16 / 7} rounded={0} label={`${SUPPLIER.name} store`} />
      <View style={{ paddingHorizontal: space[4], gap: space[4], marginTop: -28 }}>
        <Rise>
          <Card>
            <Row gap={12}>
              <View style={{ borderRadius: 30, borderWidth: 3, borderColor: c.card }}><Avatar initials={SUPPLIER.initials} size={56} /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <T v="h2">{SUPPLIER.name}</T>
                <T v="xs" muted>★ {SUPPLIER.rating} ({SUPPLIER.reviews} reviews)</T>
                <VerifiedInfo />
              </View>
            </Row>
            <T v="small" muted>{SUPPLIER.about}</T>
            <Row gap={6} wrap>{CATS.map(x => <Row key={x} gap={4} style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm, backgroundColor: c.sunken }}><Icon name={catIcon(x)} size={13} color={c.ink2} /><T v="xs">{x}</T></Row>)}</Row>
            <Row gap={10}>
              <Button title="Message" icon="chat" variant="secondary" small onPress={() => nav.push('/message-thread', 'default')} style={{ flex: 1 }} />
              <Button title="Ask for a quote" icon="doc" small onPress={() => ask('i1')} style={{ flex: 1 }} />
            </Row>
          </Card>
        </Rise>

        <Rise i={1} style={{ gap: 10 }}>
          <Row between><T v="h3">Catalogue</T><T v="xs" muted>{INPUTS.length} farm inputs</T></Row>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ paddingHorizontal: space[4], gap: 8 }}>
            <Chip label="All" on={cat === 'All'} onPress={() => setCat('All')} />
            {CATS.map(x => <Chip key={x} label={x} icon={catIcon(x)} on={cat === x} onPress={() => setCat(x)} />)}
          </ScrollView>
          <ListCard>{list.map((p, i) => (
            <InputRow key={p.id} p={p} first={i === 0} onPress={() => ask(p.id)}
              right={p.status === 'Out of stock' ? undefined : <Button title="Quote" small variant="soft" onPress={() => ask(p.id)} />} />
          ))}</ListCard>
          <T v="xs" muted>Prices are per pack and may change. Ask for a quote to confirm stock, final price and delivery. An enquiry is not an order.</T>
        </Rise>

        <Rise i={2}>
          <Card>
            <T v="h3">About the store</T>
            <Kv rows={[['Location', SUPPLIER.place], ['Hours', SUPPLIER.hours], ['Delivers to', 'Agbor, Asaba, Issele-Uku'], ['On OgaFarm since', SUPPLIER.since]]} />
          </Card>
        </Rise>
        <Row style={{ justifyContent: 'center' }}><TextLink title="Report this store or a product" onPress={() => setReport(true)} /></Row>
        <ReportSheet visible={report} onClose={() => setReport(false)} what="store" />
        <View style={{ height: space[4] }} />
      </View>
    </Screen>
  );
}
