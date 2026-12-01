/* Supplier · Add or edit a farm input (F06 R3): product, brand/spec, category, pack size, price, quantity, minimum order,
   availability and next date, condition, storage, defects; for regulated inputs the NAFDAC or registration number,
   expiry, usage and safety instructions, batch notes; and the prohibited-items declaration (Product safety §4, §8). States: add, edit. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { INPUT_AVAIL, INPUT_CATS, INPUT_UNITS, INPUTS, REGULATED } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Button, Card, Field, Input, Press, Rise, Row, T } from '@/ui/kit';
import { TextArea } from '@/ui/market';
import { Screen } from '@/ui/screen';
import { SafetyFields } from '@/components/policy';
import { Select } from '@/ui/select';

const DATES = ['Mon 1 Dec', 'Thu 4 Dec', 'Mon 8 Dec', 'Mon 15 Dec', 'January 2027'];

export default function InputForm() {
  const { c } = useTheme();
  const [state] = useScreenState('/supplier/input-form', 'Farm input', ['add', 'edit']);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const edit = state === 'edit';
  const src = edit ? INPUTS.find(p => p.id === id) ?? INPUTS[3] : undefined;
  const nav = useNav();
  const { toast } = useProto();
  const [photos, setPhotos] = useState(0);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [cat, setCat] = useState('Fertiliser');
  const [pack, setPack] = useState('');
  const [unit, setUnit] = useState('bag');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');
  const [min, setMin] = useState('1');
  const [avail, setAvail] = useState('Available now');
  const [next, setNext] = useState(DATES[1]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [declared, setDeclared] = useState(false);
  useEffect(() => {
    setPhotos(src ? 2 : 0); setName(src?.name ?? ''); setBrand(src?.brand ?? ''); setCat(src?.cat ?? 'Fertiliser'); setPack(src?.pack ?? '');
    setUnit(src?.unit ?? 'bag'); setPrice(src ? String(src.price) : ''); setQty(src ? src.qty.replace(/\D/g, '') : ''); setMin(String(src?.min ?? 1));
    setAvail(src?.status ?? 'Available now'); setNext(src?.next ?? DATES[1]); setNote(src?.note ?? ''); setDeclared(!!src);
  }, [src]);
  const regulated = REGULATED.includes(cat);
  const ready = !!name.trim() && !!Number(price) && !!pack.trim() && declared;
  const save = () => { setBusy(true); setTimeout(() => { setBusy(false); haptic.success(); toast(edit ? 'Changes saved' : 'Farm input added to your catalogue'); nav.replace('/supplier/catalogue'); }, 800); };

  return (
    <Screen keyboard footer={<Row gap={10}>
      <Button title="Save draft" variant="secondary" onPress={() => { toast('Draft saved'); nav.replace('/supplier/catalogue'); }} style={{ flex: 1 }} />
      <Button title={edit ? 'Save' : 'Publish'} icon="check" disabled={!ready} loading={busy} onPress={save} style={{ flex: 1 }} />
    </Row>}>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">{edit ? 'Edit farm input' : 'Add farm input'}</T>
        <T v="small" muted>Clear pack sizes and an honest stock count win more quotes.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Row between><T v="h3">Photos</T><T v="small" muted>{photos} of 6</T></Row>
          <Row gap={10} wrap>
            {Array.from({ length: photos }, (_, i) => (
              <View key={i} style={{ width: 80, height: 80, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Icon name="image" size={24} color={c.primaryInk} /></View>
            ))}
            {photos < 6 && <Press onPress={() => { haptic.tap(); setPhotos(n => n + 1); }} label="Add photo"
              style={{ width: 80, height: 80, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Icon name="camera" size={22} color={c.ink2} /><T v="xs" muted>Add photo</T>
            </Press>}
          </Row>
          <T v="xs" muted>Show the pack and its label clearly.</T>
        </Card>
      </Rise>

      <Rise i={2}>
        <Card>
          <Field label="Product name" required><Input value={name} onChangeText={setName} placeholder="e.g. NPK 15-15-15 fertiliser" /></Field>
          <Field label="Brand or specification"><Input value={brand} onChangeText={setBrand} placeholder="e.g. Indorama, grade, variety" /></Field>
          <Field label="Category" required><Select label="Category" options={INPUT_CATS.map(([value, icon]) => ({ value, icon }))} value={cat} onChange={setCat} /></Field>
        </Card>
      </Rise>

      <Rise i={3}>
        <Card>
          <T v="h3">Price and stock</T>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Pack size" required><Input value={pack} onChangeText={setPack} placeholder="e.g. 50 kg bag" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Sold per"><Select label="Sold per" options={INPUT_UNITS} value={unit} onChange={setUnit} /></Field></View>
          </Row>
          <Field label={`Price per ${unit} (₦)`} required><Input value={price} onChangeText={t => setPrice(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="0" /></Field>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="In stock"><Input value={qty} onChangeText={t => setQty(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="0" /></Field></View>
            <View style={{ flex: 1 }}><Field label="Minimum order"><Input value={min} onChangeText={t => setMin(t.replace(/\D/g, ''))} keyboardType="number-pad" /></Field></View>
          </Row>
          <Field label="Availability"><Select label="Availability" options={INPUT_AVAIL} value={avail} onChange={setAvail} /></Field>
          {(avail === 'Expected on date' || avail === 'Out of stock') && <Field label="Next stock date" hint="Buyers can ask for a quote ahead of this date."><Select label="Next stock date" options={DATES} value={next} onChange={setNext} /></Field>}
        </Card>
      </Rise>

      <Rise i={4} style={{ gap: 12 }}>
        <SafetyFields input regulated={regulated} declared={declared} onDeclared={setDeclared} edit={edit} />
        {regulated && <Card>
          <T v="h3">Batch notes</T>
          <Field label={cat === 'Day-old chicks' ? 'Batch, hatchery and vaccination' : 'Batch number and test date'}>
            <TextArea value={note} onChangeText={setNote} placeholder={cat === 'Day-old chicks' ? "e.g. Marek's vaccine at hatch · cert. AH-0931" : 'e.g. Batch PS-2611 · germination test Oct 2026'} />
          </Field>
        </Card>}
      </Rise>
    </Screen>
  );
}
