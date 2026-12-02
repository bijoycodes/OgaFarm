/* Farmer · Subscription: current plan, auto-renew with its terms, cancel renewal, reminders, failed renewal with
   the grace period, payment history (Billing §8–11). States: active, expiring, renewal failed, renewal cancelled. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { gatewayFee } from '@/components/policy';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, Checklist, Kv, Rise, Row, Status, SwitchCard, T, TextLink } from '@/ui/kit';
import { ListCard, ListRow } from '@/ui/market';
import { Sheet } from '@/ui/pickers';
import { Screen } from '@/ui/screen';

export default function Subscription() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/farmer/subscription', 'Subscription', ['active', 'expiring', 'renewal failed', 'renewal cancelled']);
  const soon = state === 'expiring', failed = state === 'renewal failed', cancelled = state === 'renewal cancelled';
  const nav = useNav();
  const { toast } = useProto();
  const [auto, setAuto] = useState(state === 'active' || failed);
  const [ask, setAsk] = useState(false);
  const until = soon || failed ? '2 Dec 2026' : '23 Nov 2027';
  const price = 95000, fee = gatewayFee(price);
  const on = auto && !cancelled;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Subscription' }} />
      {soon && <Rise><Alert tone="warn" icon="clock" title="Your plan ends in 7 days">Renew now to keep your storefront visible. Your new term starts when the current one ends, so you lose no days.</Alert></Rise>}
      {failed && <Rise><Alert tone="danger" icon="alert" title="Renewal payment failed" action={<TextLink title="Update card and retry" onPress={() => nav.push('/farmer/plan')} />}>Your bank declined {naira(price + fee)} on 2 Dec. Your storefront stays live for a 7-day grace period, until 9 Dec. We retry once on 5 Dec.</Alert></Rise>}
      {cancelled && <Rise><Alert tone="info" icon="check" title="Auto-renew is off">You will not be charged again. Your plan stays active until {until}, then your storefront is hidden. Your listings are kept.</Alert></Rise>}
      <Rise i={1}>
        <Card>
          <T v="eyebrow">Current plan</T>
          <Row between><T v="h1">Annual</T><Status s={failed ? 'Payment failed' : soon ? 'Expiring' : 'Active'} /></Row>
          <Kv rows={[['Paid until', until], ['Price', `${naira(price)} / 12 months`], ['Gateway fee', `${naira(fee)}, paid by you`], ['Started', '23 Nov 2026']]} />
          <Row gap={10}>
            <Button title="Renew now" onPress={() => nav.push('/farmer/plan')} style={{ flex: 1 }} />
            <Button title="Change plan" variant="secondary" onPress={() => nav.push('/farmer/plan')} style={{ flex: 1 }} />
          </Row>
        </Card>
      </Rise>

      <Rise i={2} style={{ gap: 8 }}>
        <T v="h3">Renewal</T>
        <SwitchCard label="Auto-renew" on={on} onChange={v => { if (v) { setAuto(true); if (cancelled) setState('active'); toast('Auto-renew on'); } else setAsk(true); }}
          onText={`Renews on ${until} for ${naira(price + fee)} (plan + gateway fee), every 12 months, on card ending 4417.`}
          offText={`Manual renewal. Your plan ends on ${until} unless you pay again.`} />
        <Card tone="sunken">
          {([['bell', 'We remind you 7 days and 1 day before the end date, by app notification, SMS and email.'],
            ['close', 'Turn auto-renew off any time. You keep access until the end date and are not charged again.'],
            ['coins', 'Refund requests within 7 days of payment are assessed. After that, only duplicate, unauthorised or wrong charges, or a plan that never started, are refunded. Cancelling doesn’t refund the current period.'],
            ['alert', 'If a renewal fails, you get 7 days of grace before your storefront is hidden.']] as const).map(([icon, t]) => (
            <Row key={t} gap={10} style={{ alignItems: 'flex-start' }}><Icon name={icon} size={16} color={c.ink2} /><T v="small" style={{ flex: 1 }}>{t}</T></Row>
          ))}
          <TextLink title="Read the Billing and refund policy" onPress={() => nav.push('/legal', 'Billing')} />
        </Card>
      </Rise>

      <Rise i={3} style={{ gap: 8 }}>
        <T v="h3">What your plan includes</T>
        <Checklist items={[['Storefront with five tabs', true], ['Unlimited listings', true], ['Orders and buyer messages', true], ['Weekly and monthly reports', true]]} />
      </Rise>
      <Rise i={4} style={{ gap: 8 }}>
        <T v="h3">Payment history</T>
        <ListCard>
          {([['Annual plan', '23 Nov 2026 · OGF-SUB-88213', price + fee], ['Quarterly plan', '23 Aug 2026 · OGF-SUB-61057', 30000 + gatewayFee(30000)]] as const).map(([plan, meta, amt], i) => (
            <ListRow key={meta} first={i === 0} icon="receipt" title={plan} sub={meta}
              right={<View style={{ alignItems: 'flex-end', gap: 4 }}><Text style={{ fontFamily: fonts.bodyHeavy, fontSize: size.sm, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(amt)}</Text><Status s="Paid" /></View>} />
          ))}
        </ListCard>
        <TextLink title="Ask about a charge or a refund" onPress={() => nav.push('/refunds', 'default')} />
      </Rise>

      <Sheet visible={ask} onClose={() => setAsk(false)} title="Turn off auto-renew?">
        <View style={{ gap: 12, padding: 16 }}>
          <T v="small">You will not be charged on {until}. Your plan and storefront stay active until then. After that, buyers cannot see your storefront until you renew.</T>
          <T v="small" muted>This does not refund the time you have already paid for.</T>
          <Button title="Turn off auto-renew" variant="danger" onPress={() => { haptic.success(); setAuto(false); setAsk(false); setState('renewal cancelled'); }} />
          <Button title="Keep auto-renew" variant="secondary" onPress={() => setAsk(false)} />
        </View>
      </Sheet>
    </Screen>
  );
}
