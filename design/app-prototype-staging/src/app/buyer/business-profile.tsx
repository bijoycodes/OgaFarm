/* Buyer · Business buying profile (F09 R2, F07 R4): business type, name, optional business email (the account email is
   used when it is empty; "verified" shows only once it is confirmed),
   and a saved sourcing need that feeds matching. Business is a buyer sub-type, not a separate role. States: default, saved. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { UNITS } from '@/data/farmer';
import { BUSINESS_TYPES, FREQUENCIES } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Badge, Button, Card, Field, Input, Kv, Rise, Row, SwitchCard, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

export default function BusinessProfile() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/buyer/business-profile', 'Business buying profile', ['default', 'saved']);
  const nav = useNav();
  const { toast } = useProto();
  const [type, setType] = useState('Restaurant or caterer');
  const [name, setName] = useState('Mama Ngozi Kitchen');
  const [email, setEmail] = useState('');
  const ACCOUNT_EMAIL = 'ngozi.eze@example.com';
  const useAccount = !email.trim();
  const [sent, setSent] = useState(false);
  const [addr, setAddr] = useState('Nnebisi Road, Asaba');
  const [need, setNeed] = useState(true);
  const [item, setItem] = useState('Fresh tomatoes (Roma)');
  const [qty, setQty] = useState('500');
  const [unit, setUnit] = useState('kg');
  const [freq, setFreq] = useState('Weekly');
  const saved = state === 'saved';

  if (saved) return (
    <Screen footer={<Button title="Edit profile" variant="secondary" icon="edit" onPress={() => setState('default')} />}>
      <Stack.Screen options={{ title: 'Business buying' }} />
      <Rise>
        <Card>
          <Row gap={14}>
            <View style={{ width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}><Icon name="briefcase" size={26} color={c.primaryInk} /></View>
            <View style={{ flex: 1, gap: 4 }}><T v="h2">{name}</T>{sent || useAccount ? <Badge tone="ok" icon="shield">Verified business</Badge> : <Badge tone="warn" icon="clock">Business email not verified</Badge>}</View>
          </Row>
          <Kv rows={[['Business type', type], ['Business email', useAccount ? `${ACCOUNT_EMAIL} (account email)` : sent ? `${email} · verified` : `${email} · not verified yet`], ['Deliver to', addr]]} />
        </Card>
      </Rise>
      <Rise i={1}>
        <Card>
          <Row between><T v="h3">Saved sourcing need</T><Badge tone="ok">Matching on</Badge></Row>
          <Kv rows={[['Product', item], ['Quantity', `${qty} ${unit} · ${freq.toLowerCase()}`], ['Near', 'Asaba, within 50 km']]} />
          <T v="xs" muted>When a farm or supplier lists stock that fits, we let you know.</T>
        </Card>
      </Rise>
      <Rise i={2}><Button title="Post a buying request" icon="doc" onPress={() => nav.push('/buyer/rfq-new', 'default')} /></Rise>
    </Screen>
  );

  return (
    <Screen keyboard footer={<Button title="Save business profile" icon="check" disabled={!name.trim()} onPress={() => { haptic.success(); toast('Business profile saved'); setState('saved'); }} />}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">Buy for your business</T>
        <T v="small" muted>Free. Sellers see a Business badge on your requests and orders, marked Verified once the email is confirmed. Your personal orders stay as they are.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Field label="Business type" required><Select label="Business type" options={BUSINESS_TYPES} value={type} onChange={setType} /></Field>
          <Field label="Business name" required><Input value={name} onChangeText={setName} /></Field>
          <Field label="Business email (optional)" hint={useAccount ? `Leave empty to use your account email, ${ACCOUNT_EMAIL}.` : sent ? undefined : 'We send a one-time code to confirm it.'}
            right={sent ? <Badge tone="ok" icon="check" align="center">Verified</Badge> : undefined}>
            <Input value={email} onChangeText={t => { setEmail(t); setSent(false); }} placeholder="e.g. orders@yourbusiness.ng" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          </Field>
          {!sent && !useAccount && <Button title="Verify email" small variant="soft" onPress={() => { haptic.success(); setSent(true); toast('Email verified with code 482913'); }} />}
          <Field label="Usual delivery address"><Input value={addr} onChangeText={setAddr} /></Field>
        </Card>
      </Rise>

      <Rise i={2} style={{ gap: 10 }}>
        <SwitchCard label="Save what I usually buy" on={need} onChange={setNeed} onText="We alert you when matching stock is listed" offText="No sourcing alerts" />
        {need && (
          <Card>
            <Field label="Product"><Input value={item} onChangeText={setItem} /></Field>
            <Row gap={10} style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}><Field label="Quantity"><Input value={qty} onChangeText={t => setQty(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
              <View style={{ flex: 1 }}><Field label="Unit"><Select label="Unit" options={UNITS} value={unit} onChange={setUnit} /></Field></View>
            </Row>
            <Field label="How often"><Select label="How often" options={FREQUENCIES} value={freq} onChange={setFreq} /></Field>
          </Card>
        )}
      </Rise>
    </Screen>
  );
}
