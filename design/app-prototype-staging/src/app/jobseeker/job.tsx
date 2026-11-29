/* Job seeker · Job page, shared as /jobs/{id} (F13 R1, R3, R6): employer, pay, dates, what the work involves,
   safety notice, apply. One application per job; expired jobs cannot take applications (BR-JOB-04).
   States: default, applied, expired. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { SafetyNotice } from '@/components/v5';
import { JOBS } from '@/data/v5';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, IconButton, Kv, Rise, Row, T, TextLink } from '@/ui/kit';
import { shareLink, Who } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function Job() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const j = JOBS.find(x => x.id === id) ?? JOBS[0];
  const [state] = useScreenState('/jobseeker/job', 'Job', ['default', 'applied', 'expired']);
  const nav = useNav();
  const { toast } = useProto();
  const share = () => shareLink(`${j.title} at ${j.employer} on OgaFarm`, `https://farmoga.com/jobs/${j.id}`, toast);

  return (
    <Screen footer={state === 'default' ? <Button title="Apply, it’s free" icon="check" onPress={() => nav.push(`/jobseeker/apply?id=${j.id}`, 'default')} />
      : state === 'applied' ? <Button title="See my applications" variant="secondary" onPress={() => nav.replace('/jobseeker/applications')} />
      : <Button title="See similar jobs" onPress={() => nav.replace('/jobseeker/jobs')} />}>
      <Stack.Screen options={{ title: j.id, headerRight: () => <IconButton icon="share" label="Share job" onPress={share} /> }} />
      <Rise style={{ gap: 6 }}>
        <Row gap={6} wrap><Badge>{j.type}</Badge><Badge icon="briefcase">{j.skill}</Badge></Row>
        <T v="h1">{j.title}</T>
        <Text style={{ fontFamily: fonts.display, fontSize: size.x2, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(j.pay)} <Text style={{ fontFamily: fonts.body, fontSize: size.md, color: c.muted }}>{j.per}</Text></Text>
      </Rise>
      {state === 'applied' && <Rise i={1}><Alert tone="ok" icon="check" title="You applied on 27 Nov">You were shortlisted. The farm can see your first name, skills and area. Your phone is shared only if you approve.</Alert></Rise>}
      {state === 'expired' && <Rise i={1}><Alert tone="danger" icon="clock" title="Applications have closed">The deadline was {j.deadline}. This job no longer takes applications.</Alert></Rise>}

      <Rise i={2}>
        <Card>
          <Kv rows={[['Workers needed', String(j.workers)], ['Starts', j.start], ['Apply by', j.deadline], ['Where', `${j.place} · ${j.km}`], ['Posted', j.posted]]} />
        </Card>
      </Rise>
      <Rise i={3}>
        <Card>
          <T v="h3">The work</T>
          {j.details.map(d => <Row key={d} gap={10} style={{ alignItems: 'flex-start' }}><Icon name="check" size={16} color={c.primaryInk} /><T v="small" style={{ flex: 1 }}>{d}</T></Row>)}
          {j.provides.length > 0 && <><T v="label">The farm provides</T><Row gap={6} wrap>{j.provides.map(p => <Badge key={p} tone="ok">{p}</Badge>)}</Row></>}
        </Card>
      </Rise>
      <Rise i={4}>
        <Card>
          <Who initials={j.initials} name={j.employer} sub={`${j.place} · verified employer`} verified={j.verified} />
          <T v="xs" muted>Employers must have a verified farm and an active plan to post jobs.</T>
        </Card>
      </Rise>
      <Rise i={5}><SafetyNotice /></Rise>
      <Row gap={6} style={{ justifyContent: 'center' }}><Icon name="flag" size={14} color={c.muted} /><TextLink title="Report this job" onPress={() => toast('Thanks. Our team will check this job today.')} /></Row>
    </Screen>
  );
}
