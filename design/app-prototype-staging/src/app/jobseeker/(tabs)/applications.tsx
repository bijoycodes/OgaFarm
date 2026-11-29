/* Job seeker · My applications (F13 R5): submitted → reviewed → shortlisted | not selected | hired.
   States: default, empty. */
import { View } from 'react-native';
import { JOBS, MY_APPLICATIONS } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Avatar, Button, Card, Empty, Rise, Row, Status, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

export default function Applications() {
  const { c } = useTheme();
  const [state] = useScreenState('/jobseeker/applications', 'My applications', ['default', 'empty']);
  const nav = useNav();
  return (
    <Screen tabs refresh header={<TabHeader role="jobseeker" title="My applications" subtitle="Your name and phone stay private until you approve." />}>
      {state === 'empty' ? (
        <Rise><Empty icon="doc" title="No applications yet" action={<Button title="Find farm jobs" icon="search" onPress={() => nav.replace('/jobseeker/jobs')} />}>Apply for jobs for free. Your applications and replies show here.</Empty></Rise>
      ) : MY_APPLICATIONS.map((a, i) => {
        const j = JOBS.find(x => x.id === a.job)!;
        return (
          <Rise key={a.job} i={i}>
            <Card onPress={() => a.status === 'Shortlisted' ? nav.push('/jobseeker/contact-request', 'request') : nav.push(`/jobseeker/job?id=${j.id}`, 'applied')}>
              <Row gap={12}>
                <Avatar initials={j.initials} size={44} />
                <View style={{ flex: 1 }}><T v="label">{j.title}</T><T v="xs" muted>{j.employer} · {a.when}</T></View>
                <Status s={a.status} />
              </Row>
              <T v="small" muted>{a.note}</T>
              {a.status === 'Shortlisted' && <Row gap={4}><T v="small" color={c.primaryInk} bold>Review contact request</T><Icon name="chev" size={14} color={c.primaryInk} /></Row>}
            </Card>
          </Rise>
        );
      })}
    </Screen>
  );
}
