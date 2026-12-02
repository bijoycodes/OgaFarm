/* Refunds (all roles): status and history of full and partial refunds, back to the original payment method, and a
   request form for a wrong or duplicate charge (client reply §6, Billing §12–13). States: default, partial, request. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { REFUND_TIMING } from '@/components/policy';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { Alert, Button, Card, Field, Kv, Rise, Row, Status, T, Timeline } from '@/ui/kit';
import { Choice, TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';

type Refund = { id: string; what: string; kind: 'Full refund' | 'Partial refund'; amount: number; of: number; to: string; status: string; steps: [string, string?][]; done: number };
const REFUNDS: Refund[] = [
  { id: 'RF-1093', what: 'Group G-163 · Catfish (did not fill)', kind: 'Full refund', amount: 14200, of: 14200, to: 'Card ending 4417', status: 'Refund started',
    steps: [['Approved', '18 Nov · automatic, group did not fill'], ['Sent to payment provider', '19 Nov'], ['At your bank', 'Usually 3–5 business days'], ['Received', '']], done: 2 },
  { id: 'RF-1088', what: 'Order OGF-10452 · 8 kg tomatoes short', kind: 'Partial refund', amount: 2800, of: 27500, to: 'Card ending 4417', status: 'Refunded',
    steps: [['Approved', '25 Nov · OgaFarm support, case DSP-2031'], ['Sent to payment provider', '26 Nov'], ['At your bank', '27 Nov'], ['Received', '28 Nov']], done: 4 }
];

export default function Refunds() {
  const [state, setState] = useScreenState('/refunds', 'Refunds', ['default', 'partial', 'request']);
  const nav = useNav();
  const { toast } = useProto();
  const [why, setWhy] = useState('');
  const [note, setNote] = useState('');

  if (state === 'request') return (
    <Screen keyboard footer={<Button title="Send request" disabled={!why} onPress={() => { haptic.success(); setState('default'); toast('Request RF-1101 sent. We reply within 2 business days.'); }} />}>
      <Stack.Screen options={{ title: 'Ask for a refund' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Ask for a refund</T><T v="small" muted>For a problem with an order, use “Report a problem” on the order instead.</T></Rise>
      <Rise i={1} style={{ gap: 10 }}>
        {[['Charged twice', 'The same payment went through more than once'], ['Wrong amount', 'More than the price shown'], ['I did not make this payment', 'Unauthorised charge'], ['Paid but not activated', 'Plan or order did not start']].map(([t, s]) => <Choice key={t} on={why === t} onPress={() => setWhy(t)} title={t} sub={s} />)}
      </Rise>
      <Rise i={2}><Field label="Details" hint="Payment reference, date, amount."><TextArea value={note} onChangeText={setNote} placeholder="e.g. OGF-SUB-88213 on 23 Nov" /></Field></Rise>
      <Alert tone="info" icon="clock">Subscription refund requests must be made within 7 calendar days of payment, except for duplicate, unauthorised or wrong charges, or a plan that never started. We acknowledge in 2 business days and decide within 10. {REFUND_TIMING}</Alert>
    </Screen>
  );

  const list = state === 'partial' ? [REFUNDS[1], REFUNDS[0]] : REFUNDS;
  return (
    <Screen footer={<Button title="Ask about a charge" variant="secondary" onPress={() => setState('request')} />}>
      <Stack.Screen options={{ title: 'Refunds' }} />
      <Rise><Alert tone="info" icon="coins">Refunds are approved by OgaFarm support and go back the way you paid. {REFUND_TIMING}</Alert></Rise>
      {list.map((r, i) => (
        <Rise key={r.id} i={i + 1}>
          <Card>
            <Row between><T v="xs" muted>{r.id} · {r.kind}</T><Status s={r.status} /></Row>
            <T v="label">{r.what}</T>
            <Kv rows={[['Refund', naira(r.amount)], ['Of your payment', naira(r.of)], ['To', r.to]]} />
            <Timeline steps={r.steps} done={r.done} />
          </Card>
        </Rise>
      ))}
      <Button title="Open case DSP-2031" variant="ghost" onPress={() => nav.push('/buyer/dispute', 'resolved')} />
    </Screen>
  );
}
