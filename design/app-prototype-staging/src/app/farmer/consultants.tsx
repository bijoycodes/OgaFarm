/* Farmer · Consultant directory (F14 R3): verified consultants only, search by speciality and location.
   States: default, empty. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { ConsultantCard } from '@/components/v5';
import { CONSULTANTS, SPECIALITIES } from '@/data/v5';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { space } from '@/theme/tokens';
import { Alert, Button, Chip, Empty, Field, Rise, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';

export default function Consultants() {
  const [state] = useScreenState('/farmer/consultants', 'Find a consultant', ['default', 'empty']);
  const [spec, setSpec] = useState('All');
  const [where, setWhere] = useState('Near Issele-Uku');
  const nav = useNav();
  const { toast } = useProto();
  const list = CONSULTANTS.filter(x => spec === 'All' || x.spec === spec);
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Consultants' }} />
      <Rise style={{ gap: 4 }}><T v="h1">Find a consultant</T><T v="small" muted>Verified experts in crops, livestock, soil and farm business.</T></Rise>
      <Field label="Location"><Select label="Location" options={['Near Issele-Uku', 'Anywhere in Delta', 'Video call only']} value={where} onChange={setWhere} /></Field>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ paddingHorizontal: space[4], gap: 8 }} accessibilityLabel="Speciality">
        <Chip label="All" on={spec === 'All'} onPress={() => setSpec('All')} />
        {SPECIALITIES.map(([s, icon]) => <Chip key={s} label={s} icon={icon} on={spec === s} onPress={() => setSpec(s)} />)}
      </ScrollView>
      {state === 'empty' || list.length === 0 ? (
        <Rise><Empty icon="seal" title="No verified consultant for this yet" action={<Button title="Tell me when one joins" icon="bell" onPress={() => toast('We will tell you when one is verified')} />}>Try another speciality, or include video calls.</Empty></Rise>
      ) : list.map((x, i) => <Rise key={x.id} i={i}><ConsultantCard x={x} onPress={() => nav.push(`/farmer/consultant?id=${x.id}`, 'default')} /></Rise>)}
      <Alert tone="warn" icon="shield">For animal disease, medicines or other regulated work, use a verified vet. Do not rely on unverified advice.</Alert>
    </Screen>
  );
}
