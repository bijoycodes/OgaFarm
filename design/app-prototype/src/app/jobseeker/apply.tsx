/* Job seeker · Apply for a job (F13 R5): what the employer sees, a short note, start date. One application per job
   (BR-JOB-04). Your phone stays private until you approve contact. States: default, sent, already applied. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { JOBS, WORKER } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Alert, Avatar, Badge, Button, Card, Checklist, Empty, Field, Rise, Row, T } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

export default function Apply() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const j = JOBS.find(x => x.id === id) ?? JOBS[1];
  const [state, setState] = useScreenState('/jobseeker/apply', 'Apply for a job', ['default', 'sent', 'already applied']);
  const nav = useNav();
  const [note, setNote] = useState('I have done three seasons of harvest work near Asaba. I can start on the first day.');
  const [from, setFrom] = useState(j.start);
  const [busy, setBusy] = useState(false);

  if (state === 'already applied') return (
    <Screen footer={<Button title="See my applications" onPress={() => nav.replace('/jobseeker/applications')} />}>
      <Stack.Screen options={{ title: 'Apply' }} />
      <Rise><Empty icon="doc" title="You already applied for this job">You can apply once per job. We will tell you when {j.employer} replies.</Empty></Rise>
    </Screen>
  );
  if (state === 'sent') return (
    <Screen footer={<>
      <Button title="See my applications" onPress={() => nav.replace('/jobseeker/applications')} />
      <Button title="Keep looking" variant="ghost" onPress={() => nav.replace('/jobseeker/jobs')} />
    </>}>
      <Stack.Screen options={{ title: 'Application sent', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Application sent">{j.employer} usually replies within 2 days.</Empty></Rise>
      <Rise i={1}><Card><T v="h3">What happens next</T><Checklist items={[['Submitted', true], ['The farm reviews it', false], ['Shortlisted: they ask to contact you', false], ['You approve, then talk', false]]} /></Card></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Send application" icon="check" loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('sent'); }, 900); }} />}>
      <Stack.Screen options={{ title: 'Apply' }} />
      <Rise style={{ gap: 4 }}><T v="h1">{j.title}</T><T v="small" muted>{j.employer} · {j.place}</T></Rise>
      <Rise i={1}>
        <Card>
          <T v="h3">What the farm sees</T>
          <Row gap={12}>
            <Avatar initials={WORKER.initials} size={44} />
            <View style={{ flex: 1 }}><T v="label">{WORKER.preferred} B.</T><T v="xs" muted>{WORKER.place.split(',')[0]} · 9 km away</T></View>
          </Row>
          <Row gap={6} wrap>{WORKER.skills.map(s => <Badge key={s}>{s}</Badge>)}</Row>
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Your full name and phone are hidden. If the farm shortlists you, they ask, and you decide.</T></Row>
        </Card>
      </Rise>
      <Rise i={2}>
        <Card>
          <Field label="Can start"><Select label="Can start" options={['Now', 'Tue 2 Dec', 'Mon 8 Dec', 'Mon 15 Dec']} value={from} onChange={setFrom} /></Field>
          <Field label="Short note (optional)" hint="Your experience, and anything the farm should know."><TextArea value={note} onChangeText={setNote} /></Field>
        </Card>
      </Rise>
      <Alert tone="warn" icon="shield">Applying is free. Never pay anyone to get or keep a job.</Alert>
    </Screen>
  );
}
