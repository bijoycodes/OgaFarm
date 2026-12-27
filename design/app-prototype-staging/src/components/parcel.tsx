/* Parcel details a transporter or logistics company needs to price a delivery.
   Used in checkout (delivery) and in buying requests sent by air cargo. */
import { useState } from 'react';
import { naira } from '@/data/sample';
import { Field, Input } from '@/ui/kit';
import { TextArea } from '@/ui/market';

/** `desc` and `value` are filled in from the order until the buyer changes them. */
export function ParcelFields({ desc, value, email: startEmail = '' }: { desc: string; value?: number; email?: string }) {
  const [email, setEmail] = useState(startEmail);
  const [instructions, setInstructions] = useState('');
  const [typedDesc, setTypedDesc] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState<string | null>(null);
  const worth = typedValue ?? (value ? String(value) : '');
  return (
    <>
      <Field label="Receiver email" hint="Used for delivery updates. Shared only after you accept a quote."><Input value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="name@example.com" /></Field>
      <Field label="What is in the parcel"><Input value={typedDesc ?? desc} onChangeText={setTypedDesc} placeholder="e.g. Fresh tomatoes in baskets" /></Field>
      <Field label="Declared value (₦)" hint="What the goods are worth. Transporters see it when they price the delivery."><Input value={worth ? naira(Number(worth)) : ''} onChangeText={t => setTypedValue(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="e.g. ₦21,000" accessibilityLabel="Declared value in naira" /></Field>
      <Field label="Special instructions (optional)" hint="Transporters see this before they quote."><TextArea value={instructions} onChangeText={setInstructions} maxLength={300} placeholder="e.g. Keep upright. Call before you arrive." accessibilityLabel="Special instructions" style={{ minHeight: 72 }} /></Field>
    </>
  );
}
