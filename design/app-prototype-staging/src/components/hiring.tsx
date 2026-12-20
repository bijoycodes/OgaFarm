/* Hiring screens shared by farmers, farm suppliers and farm owners (F13 R2–R5, BR-JOB-02…04). Each route passes its own `base`
   (/farmer, /supplier or /farmowner) so its screen id and links stay in its role. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Seg } from '@/components/supplier';
import { APPLICANTS, EMPLOYMENT, JOBS, MATCHES, PAY_PERIODS, SKILLS } from '@/data/v5';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Avatar, Badge, Button, Card, Checklist, Divider, Empty, Field, Input, Kv, Rise, Row, Stat, StatGrid, Status, T } from '@/ui/kit';
import { Stepper, TextArea } from '@/ui/market';
import { Screen, TabHeader } from '@/ui/screen';
import { Select } from '@/ui/select';

type Base = '/farmer' | '/supplier' | '/farmowner';
/** Supplier sample job (client reply 7: subscribed suppliers can post jobs too). */
const SUPPLIER_JOB = { ...JOBS[0], id: 'J-5030', title: 'Warehouse loaders', employer: 'GreenGrow Agro Inputs', initials: 'GG', place: 'Agbor, Delta', km: '0 km', skill: 'Packing and sorting', type: 'Contract' as const,
  workers: 2, pay: 5000, applicants: 4, posted: 'Yesterday', details: ['Load and stack fertiliser and feed bags', '8 am to 4 pm, Monday to Saturday', 'About 3 weeks during the planting season'], provides: ['Lunch every day', 'Gloves and back support belt', 'Paid every Friday'] };
const MINE = (base: Base) => base === '/farmer' ? [JOBS[0]] : base === '/supplier' ? [SUPPLIER_JOB] : [JOBS[3], { ...JOBS[0], id: 'J-4960', title: 'Palm fruit harvesters', employer: 'Okonjo Palm Estate', initials: 'OP', applicants: 0, posted: '5 weeks ago', status: 'Closed' as const, start: '3 Nov', deadline: '30 Oct', pay: 5000 }];

/** My job posts: farmer stack screen, or the farm owner's Hiring tab. */
export function MyJobs({ base, tab }: { base: Base; tab?: boolean }) {
  const { c } = useTheme();
  const id = tab ? `${base}/home` : `${base}/jobs`;
  const [state] = useScreenState(id, tab ? 'Hiring' : 'Farm jobs', tab ? ['default', 'new', 'empty'] : ['default', 'empty', 'no plan']);
  const nav = useNav();
  const post = () => nav.push(`${base}/job-form`, 'add');
  const jobs = MINE(base);
  const body = state === 'new' ? <>
      <Rise><Alert tone="info" icon="briefcase" title="Two steps before you can post jobs">Posting jobs and getting private worker matches needs an active plan and a verified farm.</Alert></Rise>
      <Rise i={1}><Card><Checklist items={[['Account created', true], ['Choose a plan', false], ['Verify your farm or estate', false]]} />
        <Button title="Choose a plan" onPress={() => nav.push('/farmer/plan', 'free trial')} /></Card></Rise>
    </>
    : state === 'no plan' ? <Rise><Empty icon="lock" tone="warn" title="Your plan has ended" action={<Button title="Renew plan" onPress={() => nav.push('/farmer/plan', 'trial used')} />}>Renew to post jobs and receive worker matches. Your old posts are kept.</Empty></Rise>
    : state === 'empty' ? <Rise><Empty icon="briefcase" title="No job posts yet" action={<Button title="Post a farm job" icon="plus" onPress={post} />}>Post a job and verified job seekers nearby can apply. We also show you private matches.</Empty></Rise>
    : <>
      <StatGrid>
        <Stat i={0} icon="briefcase" label="Open jobs" value={String(jobs.filter(j => j.status === 'Open').length)} />
        <Stat i={1} icon="users" gold label="Applicants" value={String(jobs[0].applicants)} sub="3 new" />
      </StatGrid>
      <Rise i={2}>
        <Card tone="soft">
          <Row gap={12}>
            <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="sparkle" size={20} color={c.primaryInk} /></View>
            <View style={{ flex: 1 }}><T v="label">{MATCHES.length} private matches near you</T><T v="xs" muted>Workers who fit, shown without names. Ask to contact them.</T></View>
          </Row>
          <Button title="See matches" variant="secondary" onPress={() => nav.push(`${base}/applicants`, 'matches')} />
        </Card>
      </Rise>
      {jobs.map((j, i) => (
        <Rise key={j.id} i={3 + i}>
          <Card onPress={() => nav.push(`${base}/applicants`, 'default')}>
            <Row between><T v="xs" muted>{j.id} · posted {j.posted}</T><Status s={j.status} /></Row>
            <T v="label">{j.title} · {j.workers} {j.workers === 1 ? 'worker' : 'workers'}</T>
            <T v="xs" muted>{naira(j.pay)} {j.per} · starts {j.start} · apply by {j.deadline}</T>
            {j.status === 'Open' && <Row between><Badge tone="gold" icon="users">{j.applicants} applicants</Badge><Row gap={4}><T v="small" color={c.primaryInk} bold>Review</T><Icon name="chev" size={14} color={c.primaryInk} /></Row></Row>}
          </Card>
        </Rise>
      ))}
      <Button title="Post a farm job" icon="plus" variant="secondary" onPress={post} />
    </>;
  return tab
    ? <Screen tabs refresh header={<TabHeader role="farmowner" title="Hiring" subtitle="Post farm jobs and find workers nearby" />}>{body}</Screen>
    : <Screen><Stack.Screen options={{ title: 'Farm jobs' }} />{body}</Screen>;
}

/** Post a farm job (F13 R3). States: add, posted. */
export function JobForm({ base }: { base: Base }) {
  const [state, setState] = useScreenState(`${base}/job-form`, 'Post a farm job', ['add', 'posted']);
  const nav = useNav();
  const { toast } = useProto();
  const farmer = base === '/farmer', supplier = base === '/supplier';
  const [title, setTitle] = useState(farmer ? 'Tomato harvesters' : supplier ? 'Warehouse loaders' : 'Tractor operator');
  const [skill, setSkill] = useState(farmer ? 'Harvesting' : supplier ? 'Packing and sorting' : 'Tractor and machinery');
  const [type, setType] = useState(farmer ? 'Seasonal' : 'Contract');
  const [workers, setWorkers] = useState(farmer ? 6 : supplier ? 2 : 1);
  const [pay, setPay] = useState(farmer ? '4000' : supplier ? '5000' : '9000');
  const [per, setPer] = useState('per day');
  const [start, setStart] = useState('Mon 8 Dec');
  const [deadline, setDeadline] = useState('Fri 5 Dec');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = !!title.trim() && !!Number(pay);

  if (state === 'posted') return (
    <Screen footer={<>
      <Button title="See applicants and matches" onPress={() => nav.replace(`${base}/applicants`, 'matches')} />
      <Button title="Share the job" icon="share" variant="ghost" onPress={() => toast('Link copied: farmoga.com/jobs/J-5012')} />
    </>}>
      <Stack.Screen options={{ title: 'Job posted', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title="Your job is live">Anyone can see it at farmoga.com/jobs/J-5012. Job seekers whose private profile fits are told now.</Empty></Rise>
      <Rise i={1}><Alert tone="info" icon="lock">Workers’ names and phone numbers stay private until they approve your contact request or apply.</Alert></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Post job" icon="check" disabled={!ready} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('posted'); }, 900); }} />}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Post a farm job</T><T v="small" muted>Clear pay and dates get more good applicants.</T></Rise>
      <Rise i={1}>
        <Card>
          <Field label="Job title" required><Input value={title} onChangeText={setTitle} placeholder="e.g. Tomato harvesters" /></Field>
          <Field label="Main skill"><Select label="Main skill" options={SKILLS.map(([value, icon]) => ({ value, icon }))} value={skill} onChange={setSkill} /></Field>
          <Field label="Type of work"><Select label="Type of work" options={EMPLOYMENT} value={type} onChange={setType} /></Field>
          <Row between>
            <T v="label" style={{ flex: 1 }}>Workers needed</T>
            <Stepper value={workers} onChange={setWorkers} min={1} unit={workers === 1 ? 'worker' : 'workers'} label="Workers needed" />
          </Row>
        </Card>
      </Rise>
      <Rise i={2}>
        <Card>
          <T v="h3">Pay and dates</T>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Pay (₦)" required><Input value={pay} onChangeText={t => setPay(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Paid"><Select label="Paid" options={PAY_PERIODS} value={per} onChange={setPer} /></Field></View>
          </Row>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Starts"><Select label="Starts" options={['Tue 2 Dec', 'Mon 8 Dec', 'Mon 15 Dec']} value={start} onChange={setStart} /></Field></View>
            <View style={{ flex: 1 }}><Field label="Apply by"><Select label="Apply by" options={['Sun 30 Nov', 'Fri 5 Dec', 'Wed 10 Dec']} value={deadline} onChange={setDeadline} /></Field></View>
          </Row>
          <Field label="Location"><Input value={farmer ? 'Okafor Family Farm, Issele-Uku' : supplier ? 'GreenGrow Agro Inputs, Agbor' : 'Okonjo Palm Estate, Ogwashi-Uku'} editable={false} /></Field>
        </Card>
      </Rise>
      <Rise i={3}>
        <Card>
          <Field label="What the work involves" hint="Tasks, hours, and what you provide (meals, tools, transport)."><TextArea value={details} onChangeText={setDetails} placeholder="e.g. Pick and sort tomatoes, 7 am to 3 pm. Lunch and gloves provided." /></Field>
        </Card>
      </Rise>
      <Alert tone="warn" icon="shield">Never ask applicants for a fee of any kind. Jobs that do are removed and the account is suspended.</Alert>
    </Screen>
  );
}

/** Applicants and private matches for a job (BR-JOB-03, F13 R5). States: default, matches, contact requested. */
export function Applicants({ base }: { base: Base }) {
  const { c } = useTheme();
  const [state, setState] = useScreenState(`${base}/applicants`, 'Applicants and matches', ['default', 'matches', 'contact requested']);
  const nav = useNav();
  const { toast } = useProto();
  const job = base === '/farmer' ? JOBS[0] : base === '/supplier' ? SUPPLIER_JOB : JOBS[3];
  const [status, setStatus] = useState<Record<string, string>>(Object.fromEntries(APPLICANTS.map(a => [a.id, a.status])));
  const tab = state === 'default' ? 'Applicants' : 'Private matches';
  const set = (id: string, s: string) => { haptic.success(); setStatus(v => ({ ...v, [id]: s })); toast(s === 'Hired' ? 'Marked as hired. Other applicants are told when the job closes.' : s === 'Not selected' ? 'Applicant told politely' : 'Added to your shortlist'); };

  return (
    <Screen>
      <Stack.Screen options={{ title: job.id }} />
      <Rise style={{ gap: 4 }}><T v="h2">{job.title}</T><T v="small" muted>{job.workers} needed · {naira(job.pay)} {job.per} · apply by {job.deadline}</T></Rise>
      <Seg items={[['Applicants', APPLICANTS.length], ['Private matches', MATCHES.length]] as ['Applicants' | 'Private matches', number][]} value={tab} onChange={t => setState(t === 'Applicants' ? 'default' : 'matches')} />

      {tab === 'Applicants' ? APPLICANTS.map((a, i) => (
        <Rise key={a.id} i={i}>
          <Card>
            <Row gap={12}>
              <Avatar initials={a.initials} size={44} />
              <View style={{ flex: 1 }}><T v="label">{a.name}</T><T v="xs" muted>{a.area} · from {a.from}</T></View>
              <Status s={status[a.id]} />
            </Row>
            <T v="small">{a.skill}</T>
            {!!a.note && <T v="small" muted>“{a.note}”</T>}
            {status[a.id] === 'Shortlisted' ? (
              <Row gap={10}>
                <Button title="Message" icon="chat" variant="secondary" small onPress={() => nav.push('/message-thread', 'default')} style={{ flex: 1 }} />
                <Button title="Hire" icon="check" small onPress={() => set(a.id, 'Hired')} style={{ flex: 1 }} />
              </Row>
            ) : status[a.id] === 'Hired' || status[a.id] === 'Not selected' ? null : (
              <Row gap={10}>
                <Button title="Not now" variant="secondary" small onPress={() => set(a.id, 'Not selected')} style={{ flex: 1 }} />
                <Button title="Shortlist" small onPress={() => set(a.id, 'Shortlisted')} style={{ flex: 1 }} />
              </Row>
            )}
          </Card>
        </Rise>
      )) : <>
        <Rise><Alert tone="info" icon="lock">These workers have not applied. Their names and phones are private. Ask to contact them: they see your job and decide.</Alert></Rise>
        {MATCHES.map((m, i) => {
          const asked = state === 'contact requested' && i === 0;
          return (
            <Rise key={m.id} i={i + 1}>
              <Card>
                <Row gap={12}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.sunken, alignItems: 'center', justifyContent: 'center' }}><Icon name="user" size={20} color={c.muted} /></View>
                  <View style={{ flex: 1 }}><T v="label">{m.label}</T><T v="xs" muted>{m.area}</T></View>
                  {asked && <Badge tone="warn" icon="clock">Waiting</Badge>}
                </Row>
                <Divider />
                <Kv rows={[['Skills', m.skill], ['Available', m.from], ['Expects', m.pay]]} />
                {asked ? <T v="xs" muted>Request sent. If they approve, you see their name and phone here.</T>
                  : <Button title="Ask to contact" icon="chat" variant="secondary" small onPress={() => { haptic.success(); setState('contact requested'); toast('Request sent. They decide whether to share contact.'); }} />}
              </Card>
            </Rise>
          );
        })}
      </>}
    </Screen>
  );
}
