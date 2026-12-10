/* Consultant · Application (F14 R1–R2, BR-JOB-06): speciality, experience, areas served, credentials and licence.
   Credentials are private and checked by our team; pending applications are never searchable. States: default, submitted. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { REGULATED_SPEC, SPECIALITIES } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, Checklist, Empty, Field, Input, Press, Rise, Row, Steps, T } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

function Upload({ label, hint, done, onPress }: { label: string; hint: string; done: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Press onPress={onPress} label={`${label}${done ? ', uploaded' : ''}`} scaleTo={0.98}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md, borderWidth: 1.5, borderStyle: done ? 'solid' : 'dashed', borderColor: done ? c.ok : c.lineStrong, backgroundColor: done ? c.okBg : 'transparent' }}>
      <Icon name={done ? 'check' : 'upload'} size={20} color={done ? c.ok : c.ink2} />
      <View style={{ flex: 1 }}><T v="label">{label}</T><T v="xs" muted>{done ? 'Uploaded · private' : hint}</T></View>
    </Press>
  );
}

export default function ConsultantApply() {
  const [state, setState] = useScreenState('/consultant/apply', 'Consultant application', ['default', 'submitted']);
  const nav = useNav();
  const [spec, setSpec] = useState('Crop agronomy and plant health');
  const [years, setYears] = useState('11');
  const [areas, setAreas] = useState('Asaba, Issele-Uku, Ogwashi-Uku · video calls anywhere');
  const [about, setAbout] = useState('');
  const [fee, setFee] = useState('From ₦15,000 per farm visit');
  const [docs, setDocs] = useState([true, false, false]);
  const [busy, setBusy] = useState(false);
  const vet = REGULATED_SPEC.includes(spec);
  const ready = docs[0] && docs[1] && (!vet || docs[2]) && !!about.trim();

  if (state === 'submitted') return (
    <Screen footer={<Button title="Go to my dashboard" onPress={() => nav.replace('/consultant/home', 'pending')} />}>
      <Stack.Screen options={{ title: 'Application sent', headerBackVisible: false }} />
      <Rise><Empty icon="seal" tone="ok" title="We are checking your credentials">This usually takes 3 to 5 business days. You do not show in the directory until you are verified.</Empty></Rise>
      <Rise i={1}><Card><Checklist items={[['Application sent', true], ['Credentials checked by our team', false], ['Profile goes live in the directory', false]]} /></Card></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Send for verification" icon="check" disabled={!ready} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('submitted'); }, 900); }} />}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}><Steps n={2} of={3} /><T v="h1">Become a consultant</T><T v="small" muted>Farmers find you in the directory once your credentials are checked. Joining is free.</T></Rise>
      <Rise i={1}>
        <Card>
          <Field label="Speciality" required><Select label="Speciality" options={SPECIALITIES.map(([value, icon]) => ({ value, icon }))} value={spec} onChange={setSpec} /></Field>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Years of experience"><Input value={years} onChangeText={t => setYears(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Typical fee"><Input value={fee} onChangeText={setFee} /></Field></View>
          </Row>
          <Field label="Areas you serve"><Input value={areas} onChangeText={setAreas} /></Field>
          <Field label="About you" required hint="Shown on your public profile."><TextArea value={about} onChangeText={setAbout} placeholder="e.g. Agronomist. I help vegetable farms fix pests, disease and low yields." /></Field>
        </Card>
      </Rise>
      <Rise i={2}>
        <Card>
          <Row between><T v="h3">Credentials</T><Badge icon="lock">Private</Badge></Row>
          <T v="small" muted>Only our verification team sees these. They are never published.</T>
          <Upload label="Government ID" hint="NIN slip, passport or driver’s licence" done={docs[0]} onPress={() => setDocs(d => [true, d[1], d[2]])} />
          <Upload label="Degree or certificate" hint="e.g. BSc Agronomy, diploma" done={docs[1]} onPress={() => setDocs(d => [d[0], true, d[2]])} />
          <Upload label={vet ? 'VCN practising licence (required)' : 'Professional licence (if any)'} hint={vet ? 'Veterinary Council of Nigeria' : 'Optional'} done={docs[2]} onPress={() => setDocs(d => [d[0], d[1], true])} />
        </Card>
      </Rise>
      {vet && <Alert tone="info" icon="shield">Veterinary advice is regulated. We confirm your licence with the Veterinary Council before you appear.</Alert>}
    </Screen>
  );
}
