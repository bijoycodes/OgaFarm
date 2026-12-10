/* Notification settings (F16 R1–R2): which topics, on which channels (in-app always; push, email and WhatsApp; no SMS
   need opt-in), quiet hours, and marketing kept separate from transactional messages. States: default. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon, type IconName } from '@/ui/Icon';
import { Alert, Button, Card, Divider, Field, Press, Rise, Row, SwitchCard, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

const CHANNELS = ['In-app', 'Push', 'Email', 'WhatsApp'] as const;
const TOPICS: [string, IconName, string][] = [
  ['Orders and payments', 'receipt', 'New orders, payment confirmed, pickup codes'],
  ['Quotes and requests', 'doc', 'Quotes received, matching buying requests'],
  ['Deliveries', 'truck', 'Transporter assigned, on the way, delivered'],
  ['Jobs', 'briefcase', 'Matching jobs, applicants, contact requests'],
  ['Consultants', 'users', 'A new consultant joins near you, replies to your requests'],
  ['Messages', 'chat', 'New messages in your conversations'],
  ['Plan and renewals', 'card', 'Renewal reminders and receipts']
];

function Dot({ on, label, onPress, locked }: { on: boolean; label: string; onPress: () => void; locked?: boolean }) {
  const { c } = useTheme();
  return (
    <Press onPress={onPress} disabled={locked} role="checkbox" selected={on} label={label} scaleTo={0.9}
      style={{ minWidth: 44, height: 32, paddingHorizontal: 8, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : 'transparent', opacity: locked ? 0.7 : 1 }}>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.xs, color: on ? c.primaryInk : c.muted }}>{label.split(': ')[1]}</Text>
    </Press>
  );
}

export default function Notifications() {
  const { c } = useTheme();
  useScreenState('/notifications', 'Notification settings', ['default']);
  const { toast } = useProto();
  const [on, setOn] = useState<Record<string, boolean>>(() => {
    const v: Record<string, boolean> = {};
    TOPICS.forEach(([t]) => CHANNELS.forEach(ch => { v[`${t}|${ch}`] = ch === 'In-app' || ch === 'Push' || (ch === 'Email' && t === 'Orders and payments'); }));
    return v;
  });
  const [quiet, setQuiet] = useState(true);
  const [from, setFrom] = useState('10 pm to 6 am');
  const [promo, setPromo] = useState(false);
  const [wa, setWa] = useState(false);

  return (
    <Screen>
      <Rise><T v="small" muted>In-app notifications are always on, so you never miss an order. Choose where else we reach you.</T></Rise>
      <Rise i={1}>
        <Card>
          {TOPICS.map(([t, icon, sub], i) => (
            <View key={t} style={{ gap: 8 }}>
              {i > 0 && <Divider />}
              <Row gap={10} style={{ alignItems: 'flex-start', paddingTop: i ? 6 : 0 }}>
                <Icon name={icon} size={18} color={c.ink2} />
                <View style={{ flex: 1 }}><T v="label">{t}</T><T v="xs" muted>{sub}</T></View>
              </Row>
              <Row gap={6} wrap>
                {CHANNELS.map(ch => {
                  const k = `${t}|${ch}`, locked = ch === 'In-app' || (ch === 'WhatsApp' && !wa);
                  return <Dot key={ch} on={on[k]} locked={locked} label={`${t}: ${ch}`} onPress={() => { haptic.select(); setOn(v => ({ ...v, [k]: !v[k] })); }} />;
                })}
              </Row>
            </View>
          ))}
        </Card>
      </Rise>
      <Rise i={2}>
        <Card>
          <T v="h3">WhatsApp</T>
          <T v="small" muted>Get order and delivery updates on WhatsApp at +234 806 555 0142. You can stop at any time by replying STOP.</T>
          {wa ? <Alert tone="ok" icon="check">WhatsApp updates are on. Pick topics above.</Alert>
            : <Button title="Turn on WhatsApp updates" icon="whatsapp" variant="secondary" onPress={() => { haptic.success(); setWa(true); toast('WhatsApp updates turned on'); }} />}
        </Card>
      </Rise>
      <Rise i={3} style={{ gap: 10 }}>
        <SwitchCard label="Quiet hours" on={quiet} onChange={setQuiet} onText="No push or WhatsApp at night, except urgent delivery issues" offText="Off" />
        {quiet && <Field label="Quiet between"><Select label="Quiet between" options={['9 pm to 6 am', '10 pm to 6 am', '11 pm to 7 am']} value={from} onChange={setFrom} /></Field>}
        <SwitchCard label="News and offers" on={promo} onChange={v => { setPromo(v); if (!v) toast('Unsubscribed. Changes apply within 10 business days.'); }} onText="Occasional tips and offers from OgaFarm by email. Every message has an unsubscribe link." offText="Off. Order, payment and safety messages are never affected." />
        <T v="xs" muted>Changes to marketing apply within 10 business days. We keep a record of what you agreed to and when.</T>
      </Rise>
    </Screen>
  );
}
