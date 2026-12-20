/* Supplier setup: business details, categories supplied, documents (F06, roles: business profile, categories, verification).
   Regulated inputs (seed, crop protection, day-old chicks) need extra proof. Reached after sign-up or "Add a role".
   States: default, submitted. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CAT_DOCS, INPUT_CATS, REGULATED } from '@/data/supplier';
import { useAccount, useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon, type IconName } from '@/ui/Icon';
import { Alert, Badge, Button, Card, Checklist, Empty, Field, Input, Press, Rise, Row, Steps, T } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { PhoneInput } from '@/ui/pickers';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

function Doc({ icon, title, note, done, onPress }: { icon: IconName; title: string; note: string; done: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Press onPress={onPress} label={`${title}${done ? ', added' : ''}`} scaleTo={0.98}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.md, borderWidth: 1.5, borderStyle: done ? 'solid' : 'dashed', borderColor: done ? c.primary : c.lineStrong, backgroundColor: done ? c.primarySoft : c.card }}>
      <View style={{ width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.card : c.sunken }}><Icon name={done ? 'check' : icon} size={20} color={done ? c.ok : c.ink2} weight={done ? 'bold' : 'regular'} /></View>
      <View style={{ flex: 1 }}><T v="label">{title}</T><T v="xs" muted>{done ? 'Added · tap to replace' : note}</T></View>
    </Press>
  );
}

const Progress = ({ n }: { n: number }) => (
  <View style={{ gap: 6 }}><Row between><Badge tone="info" align="center">Supplier setup</Badge><T v="xs" muted>Step {n} of 3</T></Row><Steps n={n} of={3} /></View>
);

export default function SupplierSignupScreen() {
  const acct = useAccount();
  return <SupplierSignup key={acct.key} />;
}

function SupplierSignup() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/supplier/signup', 'Supplier setup', ['default', 'submitted']);
  const acct = useAccount();
  const nav = useNav();
  const { toast } = useProto();
  const bola = acct.key === 'bola';
  const [biz, setBiz] = useState(bola ? 'GreenGrow Agro Inputs' : '');
  const [reg, setReg] = useState(bola ? 'BN 3418820' : '');
  const [phone, setPhone] = useState(bola ? '803 772 1045' : '');
  const [addr, setAddr] = useState(bola ? '14 Old Lagos–Asaba Road, Agbor, Delta' : '');
  const [about, setAbout] = useState(bola ? 'Certified seed, feed, fertiliser and day-old chicks for farms across Delta State.' : '');
  const [cats, setCats] = useState<string[]>(bola ? ['Seeds and seedlings', 'Fertiliser', 'Feed and livestock supplies', 'Day-old chicks'] : []);
  const [id, setId] = useState(false);
  const [cert, setCert] = useState(false);
  const [proofs, setProofs] = useState<string[]>([]);
  const regulated = cats.filter(x => REGULATED.includes(x));
  const ready = !!biz.trim() && !!addr.trim() && cats.length > 0 && id && cert && regulated.every(r => proofs.includes(r));

  if (state === 'submitted') return (
    <Screen footer={<>
      <Button title="Choose a supplier plan" onPress={() => nav.push('/farmer/plan', 'free trial')} />
      <Button title="Go to my dashboard" variant="ghost" onPress={() => nav.replace('/supplier/home', 'unverified')} />
    </>}>
      <Stack.Screen options={{ title: 'Details sent', headerBackVisible: false }} />
      <Rise><Progress n={3} /></Rise>
      <Rise i={1}><Empty icon="shield" tone="ok" title="Business details sent for review">We check supplier documents within 3–5 business days{regulated.length ? ', with an extra check for regulated inputs' : ''}. You can build your catalogue now. It goes live after your plan is paid and you are approved.</Empty></Rise>
      <Checklist items={[['Email address verified', true], ['Business details and categories', true], ['Documents reviewed by OgaFarm', false], ['Supplier plan paid', false]]} />
    </Screen>
  );

  return (
    <Screen keyboard footer={<>
      <Button title="Send for review" icon="check" disabled={!ready} onPress={() => { haptic.success(); setState('submitted'); }} />
      {!ready && <T v="xs" muted center>Add your business name, address, categories and the required documents.</T>}
    </>}>
      <Stack.Screen options={{ title: 'Become a supplier' }} />
      <Rise><Progress n={2} /></Rise>
      <Rise i={1} style={{ gap: 4 }}>
        <T v="h1">Your business</T>
        <T v="small" muted>Supplier is a paid role. Buyers see a Verified badge once our team approves your business.</T>
      </Rise>

      <Rise i={2}>
        <Card>
          <T v="h3">Business details</T>
          <Field label="Business name" required hint="Shown on your storefront."><Input value={biz} onChangeText={setBiz} placeholder="e.g. GreenGrow Agro Inputs" /></Field>
          <Field label="CAC registration number" hint="Business name (BN) or company (RC) number."><Input value={reg} onChangeText={t => setReg(t.toUpperCase())} autoCapitalize="characters" placeholder="e.g. BN 3418820" /></Field>
          <Field label="Business phone" hint="Shared with a buyer after they accept your quote."><PhoneInput value={phone} onChangeText={setPhone} /></Field>
          <Field label="Store or warehouse address" required><Input value={addr} onChangeText={setAddr} /></Field>
          <Field label="About your business"><TextArea value={about} onChangeText={setAbout} placeholder="What you sell and where you deliver" /></Field>
        </Card>
      </Rise>

      <Rise i={3}>
        <Card>
          <T v="h3">What you supply</T>
          <Field label="Categories" required hint="You will be matched to buying requests in these categories.">
            <Select multiple label="Categories" options={INPUT_CATS.map(([value, icon]) => ({ value, icon, sub: REGULATED.includes(value) ? 'Needs extra proof' : undefined }))} value={cats} onChange={setCats} placeholder="Choose categories" />
          </Field>
          {regulated.length > 0
            ? <Alert tone="info" icon="shield" title="Extra check for some categories">{regulated.length === 1 ? `${regulated[0]} needs` : `${regulated.slice(0, -1).join(', ')} and ${regulated[regulated.length - 1].toLowerCase()} each need`} an extra document, listed below. Other categories need only your ID and business certificate.</Alert>
            : cats.length > 0 && <T v="xs" muted>These categories need only your ID and business certificate.</T>}
        </Card>
      </Rise>

      <Rise i={4}>
        <Card>
          <T v="h3">Documents</T>
          <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Private. Only the OgaFarm review team can see them.</T></Row>
          <Doc icon="doc" title="Owner's National ID or passport" note="Photo or PDF · required" done={id} onPress={() => { haptic.tap(); setId(true); toast('ID added'); }} />
          <Doc icon="doc" title="CAC certificate or trade licence" note="Photo or PDF · required" done={cert} onPress={() => { haptic.tap(); setCert(true); toast('Certificate added'); }} />
          {regulated.map(r => <Doc key={r} icon="seal" title={CAT_DOCS[r]} note={`For ${r.toLowerCase()} · required`} done={proofs.includes(r)} onPress={() => { haptic.tap(); setProofs(p => [...p, r]); toast('Document added'); }} />)}
        </Card>
      </Rise>
      {!bola && <Rise i={5}><Alert tone="info" icon="info">Your ID is checked once and reused for any later role. Your buyer orders stay under Buyer.</Alert></Rise>}
    </Screen>
  );
}
