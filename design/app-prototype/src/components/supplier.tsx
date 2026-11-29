/* V3 parts used on several screens: segmented tabs, farm-input rows and tiles, the supplier share card,
   and the quote reply form (used by suppliers for enquiries and buying requests, and by farmers for buyer demand). */
import { Stack } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Linking, Text, View } from 'react-native';
import { catIcon, REGULATED, STOCK_STATES, SUPPLIER, SUPPLIER_URL, type Input } from '@/data/supplier';
import { naira } from '@/data/sample';
import { useProto } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Button, Card, CheckRow, Empty, Field, Input as TextField, Kv, Press, Rise, Row, Status, T } from '@/ui/kit';
import { shareLink, TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

/** Two or three segments (Active / Past …), with counts. */
export function Seg<K extends string>({ items, value, onChange }: { items: [K, number?][]; value: K; onChange: (k: K) => void }) {
  const { c } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', padding: 4, gap: 4, borderRadius: radius.md, backgroundColor: c.sunken }}>
      {items.map(([k, n]) => (
        <Press key={k} onPress={() => { haptic.select(); onChange(k); }} role="tab" selected={value === k} label={n === undefined ? k : `${k}, ${n}`}
          style={{ flex: 1, minHeight: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: value === k ? c.card : 'transparent' }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.sm, color: value === k ? c.primaryInk : c.muted }}>{k}{n === undefined ? '' : ` · ${n}`}</Text>
        </Press>
      ))}
    </View>
  );
}

/** Square tile with the category icon (farm inputs have pack shots in the real app; the prototype uses icons). */
export function InputTile({ cat, size: s = 56 }: { cat: string; size?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ width: s, height: s, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}>
      <Icon name={catIcon(cat)} size={Math.round(s * 0.42)} color={c.primaryInk} />
    </View>
  );
}

/** One farm input: tile, name, brand and pack, price, availability. */
export function InputRow({ p, first, onPress, right }: { p: Input; first?: boolean; onPress?: () => void; right?: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: first ? 0 : 1, borderTopColor: c.line }}>
      <Press onPress={onPress} label={`${p.name}, ${naira(p.price)} per ${p.unit}, ${p.status}`} scaleTo={0.98} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <InputTile cat={p.cat} />
        <View style={{ flex: 1, gap: 3 }}>
          <T v="label" numberOfLines={2}>{p.name}</T>
          <Text style={{ fontFamily: fonts.body, fontSize: size.xs, color: c.muted, fontVariant: ['tabular-nums'] }} numberOfLines={1}>{naira(p.price)} / {p.unit} · {p.pack} · min {p.min}</Text>
          <Row gap={6} wrap>
            <Status s={p.status} />
            {p.next && <Badge tone="info" icon="calendar">{p.next}</Badge>}
            {p.stale && <Badge tone="warn" icon="clock">{p.confirmed}</Badge>}
          </Row>
        </View>
      </Press>
      {right}
    </View>
  );
}

/** Supplier storefront link: copy, WhatsApp, share sheet. */
export function ShareSupplier() {
  const { c } = useTheme();
  const { toast } = useProto();
  const text = `Farm inputs from ${SUPPLIER.name} on OgaFarm: https://${SUPPLIER_URL}`;
  return (
    <Card tone="soft">
      <View style={{ gap: 2 }}><T v="h3">Share my storefront</T><T v="small" muted>Send your catalogue to farmers, co-operatives and WhatsApp groups.</T></View>
      <Press onPress={() => { haptic.success(); toast('Link copied'); }} label={`Copy link ${SUPPLIER_URL}`} scaleTo={0.98}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: c.card, borderWidth: 1, borderColor: c.line }}>
        <Icon name="store" size={16} color={c.muted} />
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: size.sm, color: c.ink }}>{SUPPLIER_URL}</Text>
        <Row gap={4}><Icon name="copy" size={16} color={c.primaryInk} /><Text style={{ fontFamily: fonts.bodyBold, fontSize: size.sm, color: c.primaryInk }}>Copy</Text></Row>
      </Press>
      <Row gap={10}>
        <Button title="WhatsApp" icon="whatsapp" variant="wa" small style={{ flex: 1 }}
          onPress={() => Linking.openURL(`whatsapp://send?text=${encodeURIComponent(text)}`).catch(() => toast('Opens WhatsApp with your storefront link'))} />
        <Button title="More options" icon="share" variant="secondary" small style={{ flex: 1 }} onPress={() => shareLink(`${SUPPLIER.name} on OgaFarm`, `https://${SUPPLIER_URL}`, toast)} />
      </Row>
    </Card>
  );
}

/* ---------- Quote reply (supplier enquiry / buying request, farmer buyer demand) ---------- */
export interface ReplyReq {
  id: string; kind: 'Enquiry' | 'Buying request'; item: string; qty: number; unit: string; per: string; price: number; cat?: string;
  who: string; whoSub: string; hidden: boolean; urgent?: boolean; rows: [string, string][]; note?: string;
}
const READY = ['Today', 'Tomorrow', 'Wed 3 Dec', 'Thu 4 Dec', 'Fri 5 Dec', 'Next week'];
const TERMS = ['I deliver to the buyer', 'Buyer collects from me', 'OgaFarm transporter (quoted separately)'];
const VALID = ['24 hours', '2 days', '3 days', '1 week'];

export function QuoteReply({ req, sent, onSend, onDone, doneLabel }: { req: ReplyReq; sent: boolean; onSend: () => void; onDone: () => void; doneLabel: string }) {
  const { c } = useTheme();
  const [stock, setStock] = useState('Confirmed');
  const [qty, setQty] = useState(String(req.qty));
  const [price, setPrice] = useState(String(req.price));
  const [ready, setReady] = useState(READY[1]);
  const [terms, setTerms] = useState(TERMS[0]);
  const [valid, setValid] = useState(VALID[1]);
  const [notes, setNotes] = useState('');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const none = stock === 'Unavailable';
  const total = (Number(qty) || 0) * (Number(price) || 0);
  const ok = checked && (none || (!!Number(qty) && !!Number(price)));
  const regulated = !!req.cat && REGULATED.includes(req.cat);

  if (sent) return (
    <Screen footer={<Button title={doneLabel} onPress={onDone} />}>
      <Stack.Screen options={{ title: 'Quote sent', headerBackVisible: false }} />
      <Rise><Empty icon="check" tone="ok" title={none ? 'Reply sent' : `Quote sent: ${naira(total)}`}>
        {none ? 'The buyer knows you cannot supply this time. Requests like this will keep reaching you.' : `The buyer compares your quote with others and can accept it until it expires (${valid}). A quote is not an order until the buyer accepts it.`}
      </Empty></Rise>
      {!none && <Rise i={1}><Card><Kv rows={[['Item', req.item], ['Quantity', `${qty} ${req.unit}`], ['Price', `${naira(Number(price))} / ${req.per}`], ['Stock', stock], ['Ready', ready], ['Delivery', terms]]} /></Card></Rise>}
    </Screen>
  );

  return (
    <Screen keyboard footer={<>
      <Button title={none ? 'Send reply' : total ? `Send quote · ${naira(total)}` : 'Send quote'} icon="check" disabled={!ok} loading={busy}
        onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); onSend(); }, 800); }} />
      {!checked && <T v="xs" muted center>Confirm you checked your stock to send.</T>}
    </>}>
      <Stack.Screen options={{ title: req.id }} />
      <Rise style={{ gap: 6 }}>
        <Row gap={8} wrap><Badge tone="info" align="center">{req.kind}</Badge>{req.urgent && <Badge tone="warn" icon="clock" align="center">Urgent</Badge>}</Row>
        <T v="h2">{req.item}</T>
        <T v="small" muted>{req.qty} {req.unit} requested. {req.kind === 'Enquiry' ? 'An enquiry is not an order: the buyer decides after seeing your quote.' : 'You were matched because your stock fits this request.'}</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Row gap={12}>
            <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.sunken }}><Icon name={req.hidden ? 'lock' : 'user'} size={18} color={c.ink2} /></View>
            <View style={{ flex: 1 }}><T v="label">{req.who}</T><T v="xs" muted>{req.whoSub}</T></View>
          </Row>
          <Kv rows={req.rows} />
          {req.note && <Card tone="sunken" tight><T v="small">“{req.note}”</T></Card>}
          {req.hidden && <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>The buyer's name and phone are shared with you only if they accept your quote.</T></Row>}
        </Card>
      </Rise>

      <Rise i={2}>
        <Card>
          <T v="h3">Your quote</T>
          <Field label="Stock" required><Select label="Stock" options={STOCK_STATES} value={stock} onChange={setStock} /></Field>
          {!none && <>
            <Row gap={10} style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}><Field label={`Quantity (${req.unit})`} required><TextField value={qty} onChangeText={t => setQty(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
              <View style={{ flex: 1 }}><Field label={`Price per ${req.per} (₦)`} required><TextField value={price} onChangeText={t => setPrice(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
            </Row>
            {stock === 'Partial' && Number(qty) >= req.qty && <Alert tone="warn" icon="alert">Partial stock: lower the quantity to what you can supply.</Alert>}
            <Row between style={{ paddingVertical: 4 }}><T v="small" muted>Total for the buyer</T><Text style={{ fontFamily: fonts.display, fontSize: size.lg, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(total)}</Text></Row>
            <Field label={stock === 'Expected later' ? 'Ready from' : 'Earliest date'} required><Select label="Earliest date" options={READY} value={ready} onChange={setReady} /></Field>
            <Field label="Delivery" hint="Transport is always priced separately from the goods."><Select label="Delivery" options={TERMS} value={terms} onChange={setTerms} /></Field>
            <Field label="Quote valid for" hint="After this the buyer can no longer accept it."><Select label="Quote valid for" options={VALID} value={valid} onChange={setValid} /></Field>
          </>}
          <Field label={regulated ? 'Quality notes (batch, expiry, vaccination)' : 'Conditions or quality notes (optional)'}>
            <TextArea value={notes} onChangeText={setNotes} placeholder={regulated ? 'e.g. Batch PS-2611, expires 08/2028' : 'e.g. Sorted grade A, packed in 25 kg crates'} />
          </Field>
        </Card>
      </Rise>

      <Rise i={3}><CheckRow label="I checked my stock today and this quote is accurate." on={checked} onChange={setChecked} /></Rise>
    </Screen>
  );
}
