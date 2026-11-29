/* Job seeker · Jobs tab: browse open farm jobs (anyone can, BR-JOB-01), search, skill chips, jobs that match your
   private profile first. States: default, empty. */
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { JobCard, SafetyNotice } from '@/components/v5';
import { JOBS, SKILLS, WORKER } from '@/data/v5';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size, space } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Badge, Button, Chip, Empty, Rise, Row, T } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

export default function Jobs() {
  const { c } = useTheme();
  const [state] = useScreenState('/jobseeker/jobs', 'Farm jobs', ['default', 'empty']);
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('All');
  const nav = useNav();
  const { toast } = useProto();
  const list = JOBS.filter(j => (skill === 'All' || j.skill === skill) && (!q || `${j.title} ${j.employer} ${j.place}`.toLowerCase().includes(q.toLowerCase())));
  const match = (s: string) => WORKER.skills.includes(s);

  return (
    <Screen tabs refresh header={<TabHeader role="jobseeker" title="Farm jobs" subtitle="Verified farms near Asaba. Free to apply." />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.card }}>
        <Icon name="search" size={18} color={c.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search jobs, farms, towns…" placeholderTextColor={c.muted} accessibilityLabel="Search jobs" style={{ flex: 1, minHeight: 48, fontFamily: fonts.body, fontSize: size.md, color: c.ink }} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ paddingHorizontal: space[4], gap: 8 }} accessibilityLabel="Skills">
        <Chip label="All" on={skill === 'All'} onPress={() => setSkill('All')} />
        {SKILLS.map(([s, icon]) => <Chip key={s} label={s} icon={icon} on={skill === s} onPress={() => setSkill(s)} />)}
      </ScrollView>

      {state === 'empty' || list.length === 0 ? (
        <Rise><Empty icon="briefcase" title="No jobs like this near you yet" action={<Button title="Tell me about new jobs" icon="bell" onPress={() => toast('We will tell you when a matching job is posted')} />}>Try another skill, or keep your profile up to date and we will tell you first.</Empty></Rise>
      ) : <>
        <Row between><T v="small" muted>{list.length} open jobs · within 100 km</T><T v="xs" muted>Newest first</T></Row>
        {list.map((j, i) => <Rise key={j.id} i={i}><JobCard j={j} onPress={() => nav.push(`/jobseeker/job?id=${j.id}`, j.id === 'J-5012' ? 'applied' : 'default')} right={match(j.skill) ? <Badge tone="gold" icon="sparkle">Fits you</Badge> : undefined} /></Rise>)}
      </>}
      <Rise i={5}><SafetyNotice /></Rise>
    </Screen>
  );
}
