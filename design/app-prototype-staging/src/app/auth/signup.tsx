/* Sign up: one role to start (Buyer by default), email (required) + phone (required, with country; not used to sign in or reset) + password. Code by email, once.
   Terms and age boxes start unticked; marketing is a separate optional box (Terms §1, §4, Marketing policy §3). */
import { router } from 'expo-router';
import { useState } from 'react';
import type { RoleKey } from '@/data/roles';
import { useNav, useScreenState } from '@/proto/Proto';
import { Alert, Button, CheckRow, Field, Input, PasswordInput, Rise, Row, Stack, T, TextLink } from '@/ui/kit';
import { PhoneInput, RolePicker } from '@/ui/pickers';
import { Screen } from '@/ui/screen';

export default function Signup() {
  const [state] = useScreenState('signup', 'Sign up', ['default', 'error']);
  const bad = state === 'error';
  const [role, setRole] = useState<RoleKey>('buyer');
  const [name, setName] = useState('Ngozi Eze');
  const [email, setEmail] = useState('ngozi.eze@example.com');
  const [phone, setPhone] = useState('806 555 0142');
  const [pw, setPw] = useState('farmfresh2026');
  const [terms, setTerms] = useState(false);
  const [adult, setAdult] = useState(false);
  const nav = useNav();
  const [offers, setOffers] = useState(false);
  return (
    <Screen keyboard>
      <Rise i={0}><Stack gap={4}><T v="h1">Create your account</T><T muted>Takes about a minute. We email you a code once, to confirm your address.</T></Stack></Rise>
      {bad && <Rise><Alert tone="danger" icon="alert" title="There is a problem">Enter a full email address.</Alert></Rise>}
      <Rise i={1}><Field label="I want to join as" required hint="Pick one to start. You can add more roles later from your account."><RolePicker value={role} onChange={setRole} /></Field></Rise>
      <Rise i={2}><Field label="Full name" required><Input value={name} onChangeText={setName} autoComplete="name" textContentType="name" /></Field></Rise>
      <Rise i={3}><Field label="Email address" required hint={bad ? undefined : 'No email yet? You can create a free one, for example with Gmail, in a few minutes.'} error={bad ? 'Enter a full email address, for example ngozi@example.com.' : undefined}>
        <Input value={bad ? 'ngozi.eze@' : email} onChangeText={setEmail} invalid={bad} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      </Field></Rise>
      <Rise i={4}><Field label="Phone number" required hint="So sellers and drivers can call you about orders. You sign in with your email, not your phone, and we never send codes to it."><PhoneInput value={phone} onChangeText={setPhone} /></Field></Rise>
      <Rise i={5}><Field label="Create a password" required><PasswordInput value={pw} onChangeText={setPw} strength autoComplete="new-password" /></Field></Rise>
      <Rise i={6}><Stack gap={2}>
        <CheckRow label="I am 18 or older." on={adult} onChange={setAdult} />
        <CheckRow label="I agree to the Terms and Conditions and the Privacy Policy." on={terms} onChange={setTerms} />
        <Row gap={14} style={{ paddingLeft: 36 }}><TextLink title="Read the Terms" onPress={() => nav.push('/legal', 'Terms')} /><TextLink title="Read the Privacy Policy" onPress={() => nav.push('/legal', 'Privacy')} /></Row>
        <CheckRow label="Optional: send me offers and farm updates from OgaFarm by email. I can unsubscribe any time." on={offers} onChange={setOffers} />
      </Stack></Rise>
      <Rise i={7}><Stack gap={12}>
        <Button title="Create account" disabled={!terms || !adult} onPress={() => router.push({ pathname: '/auth/confirm-email', params: { role } })} />
        <Row gap={6} style={{ justifyContent: 'center' }}><T v="small" muted>Already have an account?</T><TextLink title="Sign in" onPress={() => router.replace('/auth/signin')} /></Row>
      </Stack></Rise>
    </Screen>
  );
}
