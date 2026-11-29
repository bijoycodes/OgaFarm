/* Job seeker · Contact request (BR-JOB-03): an employer asks to contact you. Approve to share your name and phone,
   or decline. States: request, approved, declined. */
import { Stack } from 'expo-router';
import { SafetyNotice } from '@/components/v5';
import { JOBS, WORKER } from '@/data/v5';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, Kv, Rise, Row, T } from '@/ui/kit';
import { Who } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function ContactRequest() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/jobseeker/contact-request', 'Contact request', ['request', 'approved', 'declined']);
  const nav = useNav();
  const { toast } = useProto();
  const j = JOBS[0];
  return (
    <Screen footer={state === 'request' ? <Row gap={10}>
        <Button title="Decline" variant="secondary" onPress={() => { haptic.tap(); setState('declined'); }} style={{ flex: 1 }} />
        <Button title="Share contact" icon="check" onPress={() => { haptic.success(); setState('approved'); toast('Contact shared with Okafor Family Farm'); }} style={{ flex: 1 }} />
      </Row> : state === 'approved' ? <Button title="Message the farm" icon="chat" onPress={() => nav.push('/message-thread', 'default')} />
      : <Button title="Back to jobs" variant="secondary" onPress={() => nav.replace('/jobseeker/jobs')} />}>
      <Stack.Screen options={{ title: 'Contact request' }} />
      <Rise style={{ gap: 4 }}><T v="h2">{j.employer} wants to talk to you</T><T v="small" muted>About {j.title.toLowerCase()} · {naira(j.pay)} {j.per} · starts {j.start}</T></Rise>
      {state === 'approved' && <Rise i={1}><Alert tone="ok" icon="check" title="Contact shared">The farm can now see your name and phone and may call you. You can message them here too.</Alert></Rise>}
      {state === 'declined' && <Rise i={1}><Alert tone="info" icon="lock" title="Declined">Your details stay private. The farm is told politely, without your name.</Alert></Rise>}
      <Rise i={2}>
        <Card>
          <Who initials={j.initials} name={j.employer} sub={`${j.place} · verified employer · ★ 4.8`} verified />
          <T v="small" muted>“Hello, you fit what we need for the harvest. Can we call you to agree the start date?”</T>
        </Card>
      </Rise>
      <Rise i={3}>
        <Card>
          <T v="h3">{state === 'approved' ? 'What they now see' : 'If you share, they will see'}</T>
          <Kv rows={[['Name', WORKER.name], ['Phone', '+234 803 555 0199'], ['Area', WORKER.place]]} />
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Only this farm. Other employers still see you as an anonymous match.</T></Row>
        </Card>
      </Rise>
      <Rise i={4}><SafetyNotice /></Rise>
    </Screen>
  );
}
