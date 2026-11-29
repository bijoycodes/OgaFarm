/* Farmer · Consultant profile (F14 R3–R4): verified badge, speciality, services, fee guide, message or call.
   States: default, away. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { ConsultantProfileBody } from '@/components/consultant';
import { CONSULTANTS, REGULATED_SPEC } from '@/data/v5';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { Alert, Button, Rise, Row } from '@/ui/kit';
import { Screen } from '@/ui/screen';

export default function Consultant() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const x = CONSULTANTS.find(c => c.id === id) ?? CONSULTANTS[0];
  const [state] = useScreenState('/farmer/consultant', 'Consultant profile', ['default', 'away']);
  const nav = useNav();
  const { toast } = useProto();
  return (
    <Screen footer={state === 'away' ? <Button title="Find another consultant" variant="secondary" onPress={() => nav.replace('/farmer/consultants', 'default')} />
      : <Row gap={10}>
          <Button title="Call" icon="phone" variant="secondary" onPress={() => toast('Calling +234 803 555 0142')} style={{ flex: 1 }} />
          <Button title="Message" icon="chat" onPress={() => nav.push('/message-thread', 'default')} style={{ flex: 1 }} />
        </Row>}>
      <Stack.Screen options={{ title: '' }} />
      {state === 'away' && <Rise><Alert tone="info" icon="clock" title="Not taking new farmers right now">Back on Mon 8 Dec. You can still read the profile.</Alert></Rise>}
      <ConsultantProfileBody x={x} />
      {REGULATED_SPEC.includes(x.spec) && <Alert tone="ok" icon="shield">Licence confirmed with the Veterinary Council of Nigeria.</Alert>}
      <Alert tone="info" icon="info">OgaFarm checks credentials but does not employ consultants. Agree fees and the visit before any work starts.</Alert>
    </Screen>
  );
}
