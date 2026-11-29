/* Supplier · Catalogue: farm inputs by category, stock check, add or edit. States: default, empty. */
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { InputRow } from '@/components/supplier';
import { INPUT_CATS, INPUTS } from '@/data/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { space } from '@/theme/tokens';
import { Button, Chip, Empty, IconButton, Rise, T } from '@/ui/kit';
import { ListCard } from '@/ui/market';
import { Screen, TabHeader } from '@/ui/screen';

const USED = INPUT_CATS.filter(([cat]) => INPUTS.some(p => p.cat === cat));

export default function Catalogue() {
  const [state] = useScreenState('/supplier/catalogue', 'Catalogue', ['default', 'empty']);
  const [cat, setCat] = useState('All');
  const [checked, setChecked] = useState<string[]>([]);
  const nav = useNav();
  const { toast } = useProto();
  const list = INPUTS.filter(p => cat === 'All' || p.cat === cat).map(p => checked.includes(p.id) ? { ...p, stale: false } : p);
  const add = () => nav.push('/supplier/input-form', 'add');
  return (
    <Screen tabs refresh header={<TabHeader role="supplier" title="Catalogue" subtitle={state === 'empty' ? undefined : `${INPUTS.length} farm inputs · shown on your storefront`}
      right={<IconButton icon="plus" label="Add farm input" onPress={add} />} />}>
      {state === 'empty' ? (
        <Rise><Empty icon="grid" title="Your catalogue is empty" action={<Button title="Add farm input" icon="plus" onPress={add} />}>Add seed, feed, fertiliser, chicks or tools with a price and pack size. Buyers can then ask you for a quote.</Empty></Rise>
      ) : <>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ paddingHorizontal: space[4], gap: 8 }}>
          <Chip label={`All · ${INPUTS.length}`} on={cat === 'All'} onPress={() => setCat('All')} />
          {USED.map(([c, icon]) => <Chip key={c} icon={icon} label={c} on={cat === c} onPress={() => setCat(c)} />)}
        </ScrollView>
        <Rise>
          <ListCard>
            {list.map((p, i) => (
              <InputRow key={p.id} p={p} first={i === 0} onPress={() => nav.push(`/supplier/input-form?id=${p.id}`, 'edit')}
                right={p.stale ? <Button title="Confirm" small onPress={() => { haptic.success(); setChecked(v => [...v, p.id]); toast(`Stock confirmed: ${p.name}`); }} /> : undefined} />
            ))}
          </ListCard>
        </Rise>
        <T v="xs" muted center>Tap an input to edit it. Confirm stock weekly so you keep matching buying requests.</T>
      </>}
    </Screen>
  );
}
