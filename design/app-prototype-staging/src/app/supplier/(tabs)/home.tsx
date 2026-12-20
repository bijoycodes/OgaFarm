/* Supplier · Dashboard: numbers, add a farm input, share the storefront, enquiries and requests to answer, recent orders.
   States: default, new account, unverified. A supplier role added in the demo opens on "new account". */
import { View } from 'react-native';
import { ShareSupplier } from '@/components/supplier';
import { naira } from '@/data/sample';
import { SUPPLIER_INBOX, SUPPLIER_ORDERS } from '@/data/supplier';
import { useAccount, useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { PayoutsLink } from '@/components/policy';
import { Alert, Button, Card, Empty, Press, Rise, Row, Stat, StatGrid, Status, T, TextLink } from '@/ui/kit';
import { ListCard, ListRow } from '@/ui/market';
import { Screen, TabHeader } from '@/ui/screen';

export default function SupplierHome() {
  const { c } = useTheme();
  const acct = useAccount();
  const [picked] = useScreenState('/supplier/home', 'Supplier dashboard', ['default', 'new account', 'unverified']);
  const state = acct.key === 'bola' ? picked : 'new account';
  const nav = useNav();
  const first = acct.name.split(' ')[0];
  const open = SUPPLIER_INBOX.filter(x => x.status === 'New');

  if (state === 'new account') {
    const steps: [string, string, boolean, () => void][] = [
      ['Business details and verification', 'Categories you supply and your documents', false, () => nav.push('/supplier/signup', 'default')],
      ['Choose a supplier plan', 'Your storefront goes live after plan and checks', false, () => nav.push('/farmer/plan', 'free trial')],
      ['Add your first farm input', 'Price, pack size and stock', false, () => nav.push('/supplier/input-form', 'add')],
      ['Share your storefront', 'Send your link to farmers on WhatsApp', false, () => nav.replace('/supplier/catalogue')]
    ];
    return (
      <Screen tabs header={<TabHeader role="supplier" title={`Welcome, ${first}`} subtitle="A few steps to your first quote." />}>
        <Rise>
          <Card>
            <Row between><T v="h3">Get your store ready</T><T v="small" muted>0 of {steps.length} done</T></Row>
            {steps.map(([t, sub, done, go], i) => (
              <Press key={t} onPress={go} label={t} scaleTo={0.985}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: c.line, backgroundColor: done ? c.primarySoft : c.card }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: c.lineStrong }}><T v="xs" bold>{i + 1}</T></View>
                <View style={{ flex: 1 }}><T v="label">{t}</T><T v="xs" muted>{sub}</T></View>
                <Icon name="chev" size={16} color={c.muted} />
              </Press>
            ))}
          </Card>
        </Rise>
        <Rise i={1}><Empty icon="doc" title="No enquiries yet">When farmers ask about your inputs, or a buying request matches your catalogue, it appears here.</Empty></Rise>
      </Screen>
    );
  }

  return (
    <Screen tabs refresh header={<TabHeader role="supplier" title={`Hi, ${first}`} subtitle="Here is GreenGrow Agro Inputs today." />}>
      {state === 'unverified' && <Rise><Alert tone="info" icon="clock" title="Verification in progress">Your catalogue is ready but hidden from buyers until we approve your business documents (usually 3–5 business days). Regulated inputs such as chicks and crop protection get an extra check.</Alert></Rise>}

      <StatGrid>
        <Stat i={0} icon="grid" label="Catalogue" value="7" sub="1 needs a stock check" />
        <Stat i={1} icon="doc" gold label="To answer" value={String(open.length)} sub="1 urgent request" />
        <Stat i={2} icon="wallet" label="Sales this month" value={naira(1051000)} sub="3 orders" />
        <Stat i={3} icon="star" label="Rating" value="4.7" sub="31 reviews" />
      </StatGrid>

      <Rise i={4}><PayoutsLink who="supplier" amount={441000} /></Rise>
      <Rise i={4}><Button title="Add farm input" icon="plus" onPress={() => nav.push('/supplier/input-form', 'add')} /></Rise>

      <Rise i={5} style={{ gap: 8 }}>
        <Row between><T v="h3">Needs your answer</T><TextLink title="See all" onPress={() => nav.replace('/supplier/quotes')} /></Row>
        <ListCard>
          {open.map((x, i) => (
            <Press key={x.id} onPress={() => nav.push('/supplier/respond', x.state)} label={`${x.kind} ${x.id}: ${x.qty} ${x.item}, from ${x.who}`} scaleTo={0.99}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
              <View style={{ width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: x.urgent ? c.warnBg : c.primarySoft }}>
                <Icon name={x.kind === 'Enquiry' ? 'chat' : 'sparkle'} size={20} color={x.urgent ? c.warn : c.primaryInk} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="label" numberOfLines={1}>{x.qty} · {x.item}</T>
                <T v="xs" muted numberOfLines={1}>{x.kind} · {x.who} · {x.when}</T>
              </View>
              <Icon name="chev" size={16} color={c.muted} />
            </Press>
          ))}
        </ListCard>
      </Rise>

      <Rise i={6}><Alert tone="warn" icon="clock" title="Confirm stock: Glyphosate herbicide" action={<View style={{ marginTop: 6 }}><TextLink title="Open catalogue" onPress={() => nav.replace('/supplier/catalogue')} /></View>}>Last confirmed 8 days ago. Fresh stock ranks higher when requests are matched.</Alert></Rise>

      <Rise i={7}><ShareSupplier /></Rise>

      <Rise i={7}><ListCard><ListRow first icon="briefcase" title="Hire farm workers" sub="1 open job · 4 applicants · needs an active plan" onPress={() => nav.push('/supplier/jobs', 'default')} /></ListCard></Rise>

      <Rise i={8} style={{ gap: 8 }}>
        <Row between><T v="h3">Recent orders</T><TextLink title="View all" onPress={() => nav.replace('/supplier/orders')} /></Row>
        <ListCard>
          {SUPPLIER_ORDERS.slice(0, 2).map((o, i) => (
            <View key={o.id} style={{ flexDirection: 'row', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
              <View style={{ flex: 1, gap: 2 }}><T v="label" numberOfLines={1}>{o.buyer}</T><T v="xs" muted numberOfLines={1}>{o.qty} · {o.item}</T><Row gap={6} style={{ marginTop: 2 }}><Status s={o.status} /></Row></View>
              <T v="label">{naira(o.total)}</T>
            </View>
          ))}
        </ListCard>
      </Rise>
    </Screen>
  );
}
