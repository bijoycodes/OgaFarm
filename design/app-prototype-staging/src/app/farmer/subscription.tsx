/* Farmer · Subscription: current plan, auto-renew with its terms, cancel renewal, reminders, failed renewal with
   the grace period, payment history (Billing §8–11). States: active, expiring, renewal failed, renewal cancelled. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { gatewayFee } from '@/components/policy';
import { naira, TRIAL } from '@/data/sample';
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
  const [state, setState] = useScreenState('/farmer/subscription', 'Subscription', ['active', 'free trial', 'price change', 'expiring', 'renewal failed', 'renewal cancelled']);
  const trial = state === 'free trial', change = state === 'price change';
  const soon = state === 'expiring', failed = state === 'renewal failed', cancelled = state === 'renewal cancelled';
  const nav = useNav();
  const { toast } = useProto();
  const [auto, setAuto] = useState(state === 'active' || failed || trial || change);
  const [ask, setAsk] = useState(false);
  const until = trial ? TRIAL.firstCharge : soon || failed ? '2 Dec 2026' : '23 Nov 2027';
  const price = trial ? 5000 : 40000, fee = gatewayFee(price);
  const on = auto && !cancelled;
  const NEW_PRICE = 48000; // example of a later change made by admin

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Subscription' }} />
      {soon && <Rise><Alert tone="warn" icon="clock" title="Your plan ends in 7 days">Renew now to keep your storefront visible. Your new term starts when the current one ends, so you lose no days.</Alert></Rise>}
      {failed && <Rise><Alert tone="danger" icon="alert" title="Renewal payment failed" action={<TextLink title="Update card and retry" onPress={() => nav.push('/farmer/plan', 'trial used')} />}>Your bank declined {naira(price + fee)} on 2 Dec. Your storefront stays live for a 7-day grace period, until 9 Dec. We retry once on 5 Dec.</Alert></Rise>}
      {cancelled && <Rise><Alert tone="info" icon="check" title="Auto-renew is off">You will not be charged again. Your plan stays active until {until}, then your storefront is hidden. Your listings are kept.</Alert></Rise>}
      {trial && <Rise><Alert tone="ok" icon="check" title={`You are on a free trial until ${until}`}>The first {naira(price + fee)} is taken automatically on {until}. Turn off auto-renew before then and you pay nothing.</Alert></Rise>}
      {change && <Rise><Alert tone="info" icon="bell" title="The Annual price is changing">From your next renewal on {until}, the Annual plan costs {naira(NEW_PRICE)} instead of {naira(price)}. The period you already paid for does not change. You can change plan or turn off auto-renew before then.</Alert></Rise>}
      <Rise i={1}>
        <Card>
          <T v="eyebrow">Current plan</T>
          <Row between><T v="h1">{trial ? 'Monthly' : 'Annual'}</T><Status s={trial ? 'Free trial' : failed ? 'Payment failed' : soon ? 'Expiring' : 'Active'} /></Row>
          <Kv rows={[[trial ? 'Free until' : 'Paid until', until], ...(trial ? [['First payment', `${naira(price + fee)} on ${until}`] as [string, string]] : []), ['Price', `${naira(price)} / ${trial ? 'month' : '12 months'}`], ...(change ? [['Next renewal price', `${naira(NEW_PRICE)} / 12 months`] as [string, string]] : []), ['Gateway fee', `${naira(fee)}, paid by you`], ['Started', '23 Nov 2026']]} />
          <Row gap={10}>
            {!trial && <Button title="Renew now" onPress={() => nav.push('/farmer/plan', 'trial used')} style={{ flex: 1 }} />}
            <Button title="Change plan" variant="secondary" onPress={() => nav.push('/farmer/plan', 'trial used')} style={{ flex: 1 }} />
          </Row>
        </Card>
      </Rise>

      <Rise i={2} style={{ gap: 8 }}>
        <T v="h3">Renewal</T>
        <SwitchCard label="Auto-renew" on={on} onChange={v => { if (v) { setAuto(true); if (cancelled) setState('active'); toast('Auto-renew on'); } else setAsk(true); }}
          onText={`Renews on ${until} for ${naira(change ? NEW_PRICE + gatewayFee(NEW_PRICE) : price + fee)} (plan + gateway fee), every ${trial ? 'month' : '12 months'}, on card ending 4417.`}
          offText={trial ? `Your trial ends on ${until} and you are not charged.` : `Manual renewal. Your plan ends on ${until} unless you pay again.`} />
        <Card tone="sunken">
          {([['bell', 'We remind you 7 days and 1 day before the end date, by app notification and email.'],
            ['close', 'Turn auto-renew off any time. You keep access until the end date and are not charged again.'],
            ['coins', 'Refund requests within 7 days of payment are assessed. After that, only duplicate, unauthorised or wrong charges, or a plan that never started, are refunded. Cancelling doesn’t refund the current period.'],
            ['info', 'If a price changes, we tell you at least 30 days before your next renewal. The period you already paid for never changes.'],
            ['alert', 'If a renewal fails, you get 7 days of grace before your storefront is hidden.']] as const).map(([icon, t]) => (
            <Row key={t} gap={10} style={{ alignItems: 'flex-start' }}><Icon name={icon} size={16} color={c.ink2} /><T v="small" style={{ flex: 1 }}>{t}</T></Row>
          ))}
          <TextLink title="Read the Billing and refund policy" onPress={() => nav.push('/legal', 'Billing')} />
        </Card>
      </Rise>

      <Rise i={3} style={{ gap: 8 }}>
        <T v="h3">What your plan includes</T>
        <Checklist items={[['Storefront with five tabs', true], ['Unlimited listings', true], ['Orders and buyer messages', true], ['Weekly and monthly reports', !trial]]} />
      </Rise>
      <Rise i={4} style={{ gap: 8 }}>
        <T v="h3">Payment history</T>
        <ListCard>
          {(trial ? [['Free trial started', '23 Nov 2026 · OGF-SUB-88213', 0]] as const : [['Annual plan', '23 Nov 2026 · OGF-SUB-88213', price + fee], ['Monthly plan', '23 Oct 2026 · OGF-SUB-61057', 5000 + gatewayFee(5000)]] as const).map(([plan, meta, amt], i) => (
            <ListRow key={meta} first={i === 0} icon="receipt" title={plan} sub={meta}
              right={<View style={{ alignItems: 'flex-end', gap: 4 }}><Text style={{ fontFamily: fonts.bodyHeavy, fontSize: size.sm, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(amt)}</Text><Status s={trial ? 'Free trial' : 'Paid'} /></View>} />
          ))}
        </ListCard>
        <TextLink title="Ask about a charge or a refund" onPress={() => nav.push('/refunds', 'default')} />
      </Rise>

      <Sheet visible={ask} onClose={() => setAsk(false)} title="Turn off auto-renew?">
        <View style={{ gap: 12, padding: 16 }}>
          <T v="small">You will not be charged on {until}. Your plan and storefront stay active until then. After that, buyers cannot see your storefront until you renew.</T>
          <T v="small" muted>{trial ? 'You are still in your free trial, so you pay nothing.' : 'This does not refund the time you have already paid for.'}</T>
          <Button title="Turn off auto-renew" variant="danger" onPress={() => { haptic.success(); setAuto(false); setAsk(false); setState('renewal cancelled'); }} />
          <Button title="Keep auto-renew" variant="secondary" onPress={() => setAsk(false)} />
        </View>
      </Sheet>
    </Screen>
  );
}
