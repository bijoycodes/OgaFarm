/* Job seeker · Private availability profile (F13 R4, BR-JOB-03): preferred name, location, skills, work type,
   available from, expected pay, travel radius, notes. Employers only see anonymous matches. Pausing hides you.
   States: default, new, paused. */
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { EMPLOYMENT, SKILLS, WORKER } from '@/data/v5';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Button, Card, Field, Input, Rise, Row, SwitchCard, T } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { Screen, TabHeader } from '@/ui/screen';
import { Select } from '@/ui/select';

export default function Profile() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/jobseeker/profile', 'Private work profile', ['default', 'new', 'paused']);
  const isNew = state === 'new';
  const nav = useNav();
  const { toast } = useProto();
  const [name, setName] = useState(isNew ? '' : WORKER.preferred);
  const [place, setPlace] = useState(WORKER.place);
  const [skills, setSkills] = useState<string[]>(isNew ? [] : WORKER.skills);
  const [type, setType] = useState(WORKER.type);
  const [from, setFrom] = useState(WORKER.from);
  const [pay, setPay] = useState(isNew ? '' : WORKER.pay);
  const [radiusKm, setRadius] = useState(WORKER.radius);
  const [notes, setNotes] = useState(isNew ? '' : WORKER.notes);
  useEffect(() => { setName(isNew ? '' : WORKER.preferred); setSkills(isNew ? [] : WORKER.skills); setPay(isNew ? '' : WORKER.pay); setNotes(isNew ? '' : WORKER.notes); }, [isNew]);
  const ready = !!name.trim() && skills.length > 0;

  return (
    <Screen tabs keyboard header={<TabHeader role="jobseeker" title={isNew ? 'Set up your work profile' : 'Private work profile'} subtitle="Only you see this page. Farms see your skills and area, never your name or phone." />}>
      <Rise>
        <Card tone="soft">
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="lock" size={20} color={c.primaryInk} /></View>
            <View style={{ flex: 1, gap: 2 }}><T v="label">How matching works</T><T v="small" muted>Farms see you as “Worker 1, within 5 km, harvesting”. If they ask to contact you, you choose whether to share your phone.</T></View>
          </Row>
        </Card>
      </Rise>
      {!isNew && <SwitchCard label="Show me to farms" on={state !== 'paused'} onChange={v => { haptic.select(); setState(v ? 'default' : 'paused'); }} onText="You appear in private matches" offText="Paused: farms cannot find you" />}

      <Rise i={1}>
        <Card>
          <Field label="Preferred name" required hint="Shown to a farm only after you approve contact."><Input value={name} onChangeText={setName} placeholder="e.g. Tunde" /></Field>
          <Field label="Where you live"><Input value={place} onChangeText={setPlace} /></Field>
          <Field label="How far you can travel"><Select label="How far you can travel" options={['5 km', '15 km', '30 km', '50 km', 'Anywhere in Delta']} value={radiusKm} onChange={setRadius} /></Field>
        </Card>
      </Rise>
      <Rise i={2}>
        <Card>
          <Field label="Skills" required><Select label="Skills" multiple options={SKILLS.map(([value, icon]) => ({ value, icon }))} value={skills} onChange={setSkills} placeholder="Choose one or more" /></Field>
          <Field label="Type of work"><Select label="Type of work" options={EMPLOYMENT} value={type} onChange={setType} /></Field>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Available from"><Select label="Available from" options={['Now', 'Mon 8 Dec', 'Mon 15 Dec', 'January 2027']} value={from} onChange={setFrom} /></Field></View>
            <View style={{ flex: 1 }}><Field label="Expected pay"><Input value={pay} onChangeText={setPay} placeholder="₦ per day" /></Field></View>
          </Row>
          <Field label="About your experience"><TextArea value={notes} onChangeText={setNotes} placeholder="e.g. Two seasons of cassava harvest. I have a bicycle." /></Field>
        </Card>
      </Rise>
      <Button title={isNew ? 'Save and find jobs' : 'Save changes'} icon="check" disabled={!ready} onPress={() => { haptic.success(); toast('Profile saved'); if (isNew) nav.replace('/jobseeker/jobs'); }} />
      {state === 'paused' && <Alert tone="info" icon="eye">You can still browse and apply while paused.</Alert>}
    </Screen>
  );
}
