/* Policy pieces (client payment reply + Chatpliance policies): itemised payment summary with the gateway fee,
   one recipient wording, refund timing, seller net payout, report and "What Verified means" sheets, and the
   payouts screen shared by farmers, suppliers and transporters. OgaFarm never holds marketplace money: buyers
   pay through the gateway's split or marketplace feature and it settles the seller or transporter. */
import { Stack } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon, type IconName } from '@/ui/Icon';
import { Alert, Badge, Button, Card, CheckRow, Divider, Field, Input, Kv, Rise, Row, Stat, StatGrid, Status, T, TextLink } from '@/ui/kit';
import { Choice, ListCard, ListRow, TextArea } from '@/ui/market';
import { Sheet } from '@/ui/pickers';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

/** The gateway is still to be confirmed by the client, so screens name it generically. */
export const PROVIDER = 'our payment provider';
/** Sample gateway fee: 1.5% + ₦100, capped at ₦2,000 (shown to the buyer on its own line). */
export const gatewayFee = (n: number) => Math.min(Math.round(n * 0.015) + (n >= 2500 ? 100 : 0), 2000);
/** Same recipient wording on every checkout. */
export const paidTo = (who: string) => `Paid securely through ${PROVIDER} to ${who}. OgaFarm never holds your money.`;
export const REFUND_TIMING = 'Approved refunds start within 5 business days, back to the way you paid. Your bank may take a few more days.';

/** Itemised payment summary (Marketplace §7): product, delivery, gateway fee, total, recipient, terms. */
export function PayBreakdown({ items, delivery, recipient, terms, title = 'Summary' }:
  { items: [string, number][]; delivery?: number | 'free' | 'pickup' | string; recipient: string; terms?: string; title?: string }) {
  const { c } = useTheme();
  const sub = items.reduce((n, [, v]) => n + v, 0) + (typeof delivery === 'number' ? delivery : 0);
  const fee = gatewayFee(sub);
  const rows: [string, ReactNode][] = items.map(([k, v]) => [k, naira(v)]);
  if (delivery !== undefined) rows.push(['Delivery', typeof delivery === 'number' ? naira(delivery) : delivery === 'free' ? 'Free delivery from the farm' : delivery === 'pickup' ? 'Pickup · free' : delivery]);
  rows.push(['Payment gateway fee', naira(fee)]);
  return (
    <Card tone="sunken">
      <T v="h3">{title}</T>
      <Kv rows={rows} />
      <Divider />
      <Row between><T v="label">Total you pay</T><Text style={{ fontFamily: fonts.bodyHeavy, fontSize: size.md, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(sub + fee)}</Text></Row>
      <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>{paidTo(recipient)}</T></Row>
      <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="coins" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>{terms ?? 'Cancel free until the seller starts preparing. If something is wrong, report it within 48 hours of delivery or pickup.'} {REFUND_TIMING}</T></Row>
    </Card>
  );
}
/** Total including the gateway fee, for footers. */
export const withFee = (n: number) => n + gatewayFee(n);

/** "You have 48 hours to report a problem" after delivery or pickup is verified. */
export function DisputeWindow({ onReport }: { onReport?: () => void }) {
  return <Alert tone="info" icon="clock" title="You have 48 hours to report a problem" action={onReport && <TextLink title="Report a problem" onPress={onReport} />}>
    After that, the payment is released to the seller. Keep photos of anything wrong.
  </Alert>;
}

/** Report a product, listing or storefront (Product safety §11). */
export function ReportSheet({ visible, onClose, what }: { visible: boolean; onClose: () => void; what: string }) {
  const { toast } = useProto();
  const [why, setWhy] = useState('');
  const [note, setNote] = useState('');
  const REASONS: [string, IconName, string][] = [
    ['Unsafe or spoiled', 'alert', 'Contaminated, rotten, diseased or harmful'],
    ['Counterfeit or unregistered', 'seal', 'Fake input, or missing a NAFDAC number'],
    ['Not as described', 'doc', 'Wrong quantity, quality, condition or price'],
    ['Prohibited item', 'lock', 'Wildlife, banned chemicals, stolen goods'],
    ['Scam or off-platform payment', 'shield', 'Asked to pay outside OgaFarm']
  ];
  const close = () => { setWhy(''); setNote(''); onClose(); };
  return (
    <Sheet visible={visible} onClose={close} title={`Report this ${what}`} subtitle="The seller is not told who reported it.">
      <View style={{ gap: 10, padding: 16 }}>
        {REASONS.map(([t, icon, sub]) => <Choice key={t} icon={icon} on={why === t} onPress={() => setWhy(t)} title={t} sub={sub} />)}
        <Field label="What happened" hint="Optional. Photos help, you can add them in Messages."><TextArea value={note} onChangeText={setNote} placeholder="e.g. Label has no NAFDAC number" /></Field>
        <Button title="Send report" icon="flag" disabled={!why} onPress={() => { haptic.success(); close(); toast('Report sent. We review safety reports within 24 hours.'); }} />
      </View>
    </Sheet>
  );
}

/** What the Verified badge means (Product safety §12, Terms §11). */
export function VerifiedSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { c } = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} title="What Verified means">
      <View style={{ gap: 12, padding: 16 }}>
        {([['check', 'We checked', 'Their ID, phone, and that the farm or store is real (photos or a visit).'],
          ['alert', 'We did not check', 'Every product they sell. Verification is not a certificate of quality or safety.'],
          ['flag', 'If something is wrong', 'Report the listing. Unsafe or fake products are removed and the account can be suspended.']] as [IconName, string, string][]).map(([icon, t, s]) => (
          <Row key={t} gap={12} style={{ alignItems: 'flex-start' }}>
            <Icon name={icon} size={20} color={c.primaryInk} />
            <View style={{ flex: 1 }}><T v="label">{t}</T><T v="small" muted>{s}</T></View>
          </Row>
        ))}
        <Button title="Got it" variant="secondary" onPress={onClose} />
      </View>
    </Sheet>
  );
}

/** Tappable Verified badge that opens the explainer. */
export function VerifiedInfo() {
  const [open, setOpen] = useState(false);
  return <>
    <Row gap={6}><Badge tone="ok" icon="shield">Verified</Badge><TextLink title="What this means" onPress={() => setOpen(true)} /></Row>
    <VerifiedSheet visible={open} onClose={() => setOpen(false)} />
  </>;
}

/* ---------- Payouts (farmer, supplier, transporter) ---------- */
type Who = 'farmer' | 'supplier' | 'transporter';
const PAYOUT_STEPS = ['Paid', 'Delivered', '48 h hold', 'Eligible', 'Paid out'] as const;
type Payout = { id: string; item: string; gross: number; step: number; when: string; hold?: boolean };
const PAYOUTS: Record<Who, Payout[]> = {
  farmer: [
    { id: 'OGF-10452', item: 'Tomatoes · 60 kg', gross: 21000, step: 1, when: 'Picked up today, 12:40 pm' },
    { id: 'OGF-10409', item: 'Ugu · 30 bunches', gross: 18000, step: 2, when: 'Collected today, 8:30 am · eligible Thu 8:30 am' },
    { id: 'OGF-10288', item: 'Plantain · 4 bunches', gross: 18000, step: 0, when: 'On hold since 22 Nov', hold: true },
    { id: 'OGF-10377', item: 'Plantain · 4 bunches', gross: 18000, step: 4, when: 'Paid out 22 Nov to GTBank ••4471' }
  ],
  supplier: [
    { id: 'SUP-2231', item: 'NPK 15-15-15 · 10 bags', gross: 245000, step: 2, when: 'Delivered yesterday, 4 pm · eligible tomorrow 4 pm' },
    { id: 'SUP-2218', item: 'Layer mash · 20 bags', gross: 196000, step: 3, when: 'Eligible · in the next payout' },
    { id: 'SUP-2190', item: 'Knapsack sprayers · 4', gross: 74000, step: 4, when: 'Paid out 24 Nov to Access ••0932' }
  ],
  transporter: [
    { id: 'OGF-10452', item: 'Issele-Uku → Asaba · 38 km', gross: 6500, step: 1, when: 'In transit · paid when the buyer gives the code' },
    { id: 'OGF-10288', item: 'Ughelli → Asaba · 96 km', gross: 9000, step: 0, when: 'On hold since 22 Nov', hold: true },
    { id: 'OGF-10301', item: 'Agbor → Asaba · 64 km', gross: 7500, step: 4, when: 'Paid out 21 Nov to Opay ••2210' }
  ]
};
/** Seller pays no gateway fee in v1 (the buyer does) and there is no commission, so net = gross. Kept explicit. */
const deductions = (_g: number) => 0;

function PayoutSteps({ step, hold }: { step: number; hold?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {PAYOUT_STEPS.map((s, i) => (
        <View key={s} style={{ flex: 1, gap: 4 }}>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: hold && i === step + 1 ? c.danger : i <= step ? c.primary : c.line }} />
          <Text style={{ fontFamily: i === step ? fonts.bodyBold : fonts.body, fontSize: 10, color: i <= step ? c.ink2 : c.muted }} numberOfLines={1}>{s}</Text>
        </View>
      ))}
    </View>
  );
}

/** Payouts for one role. States: default, on hold, no account (payout account not set up). */
export function Payouts({ who }: { who: Who }) {
  const { c } = useTheme();
  const id = `/${who}/payouts`;
  const [state, setState] = useScreenState(id, 'Payouts', ['default', 'on hold', 'no account']);
  const nav = useNav();
  const { toast } = useProto();
  const list = PAYOUTS[who].filter(p => state === 'on hold' ? true : !p.hold);
  const pending = list.filter(p => p.step < 4 && !p.hold).reduce((n, p) => n + p.gross, 0);
  const paidOut = list.filter(p => p.step === 4).reduce((n, p) => n + p.gross, 0);
  const noAccount = state === 'no account';
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Payouts' }} />
      {noAccount
        ? <Rise><Alert tone="warn" icon="wallet" title="Add a payout account to get paid" action={<TextLink title="Add payout account" onPress={() => nav.push(`${id.replace('payouts', 'payout-account')}`)} />}>Buyers can still pay. Your money waits with {PROVIDER} until you add an account in your name.</Alert></Rise>
        : <Rise><Card tone="soft"><Row gap={12}><Icon name="wallet" size={22} color={c.primaryInk} /><View style={{ flex: 1 }}><T v="label">{who === 'transporter' ? 'Opay' : who === 'supplier' ? 'Access Bank' : 'GTBank'} ••{who === 'transporter' ? '2210' : who === 'supplier' ? '0932' : '4471'}</T><T v="xs" muted>Payouts every weekday · in naira (NGN)</T></View><TextLink title="Change" onPress={() => nav.push(id.replace('payouts', 'payout-account'))} /></Row></Card></Rise>}
      <StatGrid>
        <Stat i={1} icon="clock" gold label="On the way" value={naira(pending)} sub="after fees" />
        <Stat i={2} icon="check" label="Paid out (Nov)" value={naira(paidOut)} />
      </StatGrid>
      {state === 'on hold' && <Rise i={3}><Alert tone="danger" icon="scales" title="On hold: dispute on OGF-10288">The buyer reported a problem within 48 hours. Only this payout is held until support decides, usually within 3 business days. Your other payouts are not affected.</Alert></Rise>}
      <Rise i={3} style={{ gap: 8 }}>
        <T v="h3">By order</T>
        {list.map(p => (
          <Card key={p.id}>
            <Row between><T v="xs" muted>{p.id}</T>{p.hold ? <Badge tone="danger" icon="scales">On hold: dispute</Badge> : <Status s={PAYOUT_STEPS[p.step]} />}</Row>
            <T v="label">{p.item}</T>
            <PayoutSteps step={p.step} hold={p.hold} />
            <Kv rows={[[who === 'transporter' ? 'Delivery fee' : 'Order value', naira(p.gross)], ['Gateway fee', 'Paid by the buyer'], ['OgaFarm commission', 'None'], ['You receive', naira(p.gross - deductions(p.gross))]]} />
            <T v="xs" muted>{p.when}</T>
          </Card>
        ))}
      </Rise>
      <Rise i={4}>
        <Card tone="sunken">
          <T v="h3">Settlement terms</T>
          {([['shield', 'Paid by the buyer up front, held by ' + PROVIDER + ', not by OgaFarm.'],
            ['clock', 'Eligible 48 hours after delivery or pickup is confirmed with the buyer’s code, if no problem is reported.'],
            ['calendar', 'Paid out every weekday, in naira, to your account. Banks can take up to 1 business day.'],
            ['coins', 'Deductions: none in this release. The buyer pays the gateway fee and there is no OgaFarm commission.'],
            ['scales', 'A dispute or fraud check holds only that order, for only as long as needed. Chargebacks are taken from the order involved.']] as [IconName, string][]).map(([icon, t]) => (
            <Row key={t} gap={10} style={{ alignItems: 'flex-start' }}><Icon name={icon} size={16} color={c.ink2} /><T v="small" style={{ flex: 1 }}>{t}</T></Row>
          ))}
          <TextLink title="Read the Marketplace payments policy" onPress={() => nav.push('/legal', 'Marketplace payments')} />
        </Card>
      </Rise>
      {!noAccount && state === 'default' && <Button title="Show a payout on hold" variant="ghost" onPress={() => { setState('on hold'); toast('Demo: one payout on hold'); }} />}
    </Screen>
  );
}

/** Add or change the payout account. Must be in the user's own name (BR-PAY). States: default, saved. */
export function PayoutAccount({ who }: { who: Who }) {
  const [state, setState] = useScreenState(`/${who}/payout-account`, 'Payout account', ['default', 'saved']);
  const nav = useNav();
  const [bank, setBank] = useState(who === 'transporter' ? 'Opay' : 'GTBank');
  const [num, setNum] = useState('0123454471');
  const [busy, setBusy] = useState(false);
  const name = who === 'transporter' ? 'SUNDAY IKE' : who === 'supplier' ? 'AGROMART ASABA LTD' : 'EMEKA OKAFOR';
  const ok = num.length === 10;
  if (state === 'saved') return (
    <Screen footer={<Button title="Back to payouts" onPress={() => nav.replace(`/${who}/payouts`, 'default')} />}>
      <Stack.Screen options={{ title: 'Payout account', headerBackVisible: false }} />
      <Rise><Alert tone="ok" icon="check" title="Payout account saved">Future payouts go to {bank} ••{num.slice(-4)}. We sent you an email and SMS about this change.</Alert></Rise>
    </Screen>
  );
  return (
    <Screen keyboard footer={<Button title="Save payout account" icon="lock" disabled={!ok} loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); setState('saved'); }, 900); }} />}>
      <Stack.Screen options={{ title: 'Payout account' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Where should we pay you?</T><T v="small" muted>{PROVIDER[0].toUpperCase() + PROVIDER.slice(1)} pays you directly. The account must be in your own or your business’s name.</T></Rise>
      <Rise i={1}>
        <Card>
          <Field label="Bank or wallet" required><Select label="Bank or wallet" options={['GTBank', 'Access Bank', 'First Bank', 'UBA', 'Zenith Bank', 'Opay', 'Moniepoint']} value={bank} onChange={setBank} /></Field>
          <Field label="Account number" required hint="10 digits (NUBAN)."><Input value={num} onChangeText={t => setNum(t.replace(/\D/g, '').slice(0, 10))} keyboardType="number-pad" /></Field>
          {ok && <Kv rows={[['Account name', name]]} />}
        </Card>
      </Rise>
      <Rise i={2}><Alert tone="info" icon="shield">To protect you, a change of payout account is confirmed by a code sent to your phone, and payouts pause for 24 hours.</Alert></Rise>
    </Screen>
  );
}

/** Small entry card linking to payouts, used on dashboards and profiles. */
export function PayoutsLink({ who, amount }: { who: Who; amount: number }) {
  const nav = useNav();
  return (
    <ListCard>
      <ListRow first icon="wallet" title="Payouts" sub={`${naira(amount)} on the way · paid every weekday`} onPress={() => nav.push(`/${who}/payouts`, 'default')} />
    </ListCard>
  );
}

/* ---------- Listing safety fields (Product safety §4–8) ---------- */
const CONDITIONS = ['Fresh, grade A', 'Fresh, mixed sizes', 'Imperfect looks, safe to eat', 'Processed and packed', 'New, sealed', 'Opened or repacked'];
const STORAGE = ['Cool, dry place', 'Shade, ventilated', 'Refrigerated (2–8 °C)', 'Frozen', 'Live, in water', 'Away from food and children'];
export const PROHIBITED = 'Nothing in this listing is contaminated, counterfeit, recalled, unregistered where registration is needed, expired, stolen, illegal wildlife, or a banned chemical.';

/** Condition, storage, defects, shelf life, and for regulated items the NAFDAC number, expiry and usage/safety. */
export function SafetyFields({ input, regulated, declared, onDeclared, tried, edit }:
  { input?: boolean; regulated: boolean; declared: boolean; onDeclared: (v: boolean) => void; tried?: boolean; edit?: boolean }) {
  const { c } = useTheme();
  const nav = useNav();
  const [cond, setCond] = useState(input ? 'New, sealed' : 'Fresh, mixed sizes');
  const [store, setStore] = useState(input ? 'Away from food and children' : 'Shade, ventilated');
  const [defects, setDefects] = useState(edit && !input ? 'A few small skin marks on some fruit.' : '');
  const [shelf, setShelf] = useState(input ? '' : '5–7 days after picking');
  const [nafdac, setNafdac] = useState(edit ? (input ? 'A4-1027L' : '01-8840') : '');
  const [expiry, setExpiry] = useState(edit ? 'Aug 2027' : '');
  const [usage, setUsage] = useState(edit && input ? 'Apply 2 bags per hectare at planting. Wear gloves and wash hands after use. Keep away from water sources.' : '');
  const noNafdac = tried && regulated && !nafdac.trim();
  return <>
    <Card>
      <T v="h3">Condition and storage</T>
      <Field label="Condition" required><Select label="Condition" options={CONDITIONS} value={cond} onChange={setCond} /></Field>
      <Field label="How to store it" required><Select label="How to store it" options={STORAGE} value={store} onChange={setStore} /></Field>
      <Field label="Known defects" hint="Bruises, short weight, damaged packs. Write “None” if there are none."><Input value={defects} onChangeText={setDefects} placeholder="e.g. None" /></Field>
      {!input && <Field label="Shelf life" hint="How long it stays good after the buyer gets it."><Input value={shelf} onChangeText={setShelf} placeholder="e.g. 5–7 days" /></Field>}
    </Card>
    {regulated && <Card>
      <Row gap={8}><T v="h3">Registration and safety</T><Badge tone="warn" icon="seal">Required</Badge></Row>
      <T v="xs" muted>{input ? 'Fertilisers, pesticides, feed and seeds' : 'Packaged and processed foods'} need a NAFDAC or other registration number before they can be listed.</T>
      <Row gap={10} style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1.3 }}><Field label="NAFDAC or registration no." required error={noNafdac ? 'Enter the number on the label.' : undefined}><Input value={nafdac} onChangeText={t => setNafdac(t.toUpperCase())} placeholder="e.g. A4-1027L" autoCapitalize="characters" invalid={noNafdac} /></Field></View>
        <View style={{ flex: 1 }}><Field label="Expiry date" required><Input value={expiry} onChangeText={setExpiry} placeholder="MMM YYYY" /></Field></View>
      </Row>
      {input && <Field label="Usage and safety instructions" required hint="Dose, protective gear, first aid. Copy from the label."><TextArea value={usage} onChangeText={setUsage} placeholder="e.g. Apply 2 bags per hectare. Wear gloves." /></Field>}
      <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="camera" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Add a clear photo of the label with the number and expiry date.</T></Row>
    </Card>}
    <Card tone="sunken" style={tried && !declared ? { borderWidth: 1.5, borderColor: c.danger } : undefined}>
      <CheckRow on={declared} onChange={onDeclared} label={`I confirm: ${PROHIBITED}`} />
      <TextLink title="See the prohibited products list" onPress={() => nav.push('/legal', 'Product safety')} />
      {tried && !declared && <T v="xs" color={c.danger}>Tick this to publish.</T>}
    </Card>
  </>;
}

/* ---------- Handover code check (buyer's PIN; nobody completes a handover without it) ---------- */
/** 4-digit code input that only confirms when the buyer's code matches. */
export function CodeCheck({ label, code, onConfirmed, confirmTitle = 'Confirm handover', hint }:
  { label: string; code: string; onConfirmed: () => void; confirmTitle?: string; hint?: string }) {
  const { c } = useTheme();
  const [v, setV] = useState('');
  const [help, setHelp] = useState(false);
  const wrong = v.length === 4 && v !== code;
  return (
    <View style={{ gap: 10 }}>
      <Field label={label} required error={wrong ? 'That code does not match. Ask the buyer to check their app.' : undefined} hint={hint ?? `Sample code: ${code}`}>
        <Input value={v} onChangeText={t => setV(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" maxLength={4} placeholder="• • • •" invalid={wrong} accessibilityLabel={label}
          style={{ minHeight: 56, textAlign: 'center', letterSpacing: 12, fontFamily: fonts.bodyHeavy, fontSize: size.x2, borderColor: wrong ? c.danger : v.length === 4 ? c.primary : c.lineStrong }} />
      </Field>
      <Button title={confirmTitle} icon="check" disabled={v !== code} onPress={() => { haptic.success(); setV(''); onConfirmed(); }} />
      <TextLink title="Buyer can’t give the code? Ask OgaFarm support" onPress={() => setHelp(true)} />
      <CodeHelpSheet visible={help} onClose={() => setHelp(false)} />
    </View>
  );
}

/** What to do when the buyer can't give the code. The handover stays incomplete. */
export function CodeHelpSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { c } = useTheme();
  const { toast } = useProto();
  return (
    <Sheet visible={visible} onClose={onClose} title="Buyer can’t give the code?" subtitle="The handover stays incomplete until the code is entered or support steps in.">
      <View style={{ gap: 12, padding: 16 }}>
        {([['phone', 'Ask the buyer to open the order in the OgaFarm app. The code is at the top. We can also resend it by SMS.'],
          ['users', 'Someone collecting for the buyer? They need the code from the buyer.'],
          ['lock', 'Do not leave the goods without the code. Without it the order is not complete and you are not paid.']] as [IconName, string][]).map(([icon, t]) => (
          <Row key={t} gap={10} style={{ alignItems: 'flex-start' }}><Icon name={icon} size={18} color={c.ink2} /><T v="small" style={{ flex: 1 }}>{t}</T></Row>
        ))}
        <Button title="Resend code to the buyer" variant="secondary" icon="phone" onPress={() => { haptic.tap(); toast('Code sent again to the buyer by SMS'); }} />
        <Button title="Ask OgaFarm support" icon="chat" onPress={() => { haptic.success(); onClose(); toast('Support case opened. We call the buyer and you within 10 minutes.'); }} />
      </View>
    </Sheet>
  );
}

/* ---------- Group pickup list: every member has their own code ---------- */
export type GroupMember = { name: string; share: string; code: string };
export const GROUP_PICKUPS: GroupMember[] = [
  { name: 'Blessing Ikem', share: '2 shares · 20 bunches', code: '5126' }, { name: 'Ada Nnaji', share: '1 share · 10 bunches', code: '3390' },
  { name: 'Kemi Ojo', share: '1 share · 10 bunches', code: '7741' }, { name: 'Rita Okolie', share: '2 shares · 20 bunches', code: '0458' }
];
/** Farmer at the collection point, or the transporter at one group drop-off point: enter each member's own code. */
export function GroupPickupList({ who, members = GROUP_PICKUPS, initialDone = ['Rita Okolie'] }: { who: 'farmer' | 'transporter'; members?: GroupMember[]; initialDone?: string[] }) {
  const { c } = useTheme();
  const { toast } = useProto();
  const [done, setDone] = useState<string[]>(initialDone);
  const [open, setOpen] = useState<GroupMember | null>(null);
  return (
    <Card>
      <Row between><T v="h3">{who === 'farmer' ? 'Collection: each member’s code' : 'Drop-off: each member’s code'}</T><Badge tone={done.length === members.length ? 'ok' : 'gold'}>{done.length} of {members.length} handed over</Badge></Row>
      <T v="small" muted>Every member has their own pickup code. Ask for it, then hand over only that member’s share. You never see the codes in advance.</T>
      <ListCard>
        {members.map((m, i) => (
          <ListRow key={m.name} first={i === 0} icon={done.includes(m.name) ? 'check' : 'user'} title={m.name} sub={m.share}
            right={done.includes(m.name) ? <Status s="Collected" /> : <Button title="Enter code" small variant="soft" onPress={() => setOpen(m)} />} />
        ))}
      </ListCard>
      <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="users" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>A member who can’t come can send someone with their code. The name may differ; the code must match.</T></Row>
      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open ? `Hand over to ${open.name}` : ''} subtitle={open?.share}>
        {open && <View style={{ padding: 16 }}>
          <CodeCheck key={open.name} label={`${open.name}’s pickup code`} code={open.code} confirmTitle={`Hand over ${open.share.split(' · ')[0]}`}
            onConfirmed={() => { setDone(d => [...d, open.name]); setOpen(null); toast(`${open.name}’s share handed over. They have 48 hours to report a problem.`); }} />
        </View>}
      </Sheet>
    </Card>
  );
}
