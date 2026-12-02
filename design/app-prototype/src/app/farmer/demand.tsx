/* Farmer · Buyer demand: buying requests that match this farm's listings (F09 R3), with alert settings (R6: on/off, quiet hours).
   Only active, verified farmers can answer (BR-ORD-06). Buyer contact stays hidden until a quote is accepted.
   Farmers can look for buyers in any of the 36 states or Abuja, then a town or area. States: default, empty, alerts off. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { FARMER_DEMAND } from '@/data/supplier';
import { useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Badge, Card, Empty, Field, Rise, Row, Status, SwitchCard, T } from '@/ui/kit';
import { Screen } from '@/ui/screen';
import { Select } from '@/ui/select';
import { ALL_STATES, ANY_AREA, stateOptions, townsFor } from '@/data/places';

/** Sample: the state each request delivers to. */
const STATE_OF: Record<string, string> = { Agbor: 'Delta', Asaba: 'Delta', Onitsha: 'Anambra' };

const QUIET = ['Off', '9 pm – 6 am', '10 pm – 7 am', '8 pm – 8 am'];

export default function Demand() {
  const { c } = useTheme();
  const [state] = useScreenState('/farmer/demand', 'Buyer demand', ['default', 'empty', 'alerts off']);
  const nav = useNav();
  const [alerts, setAlerts] = useState(state !== 'alerts off');
  const [quiet, setQuiet] = useState(QUIET[1]);
  const [where, setWhere] = useState<string>(ALL_STATES);
  const [town, setTown] = useState(ANY_AREA);
  const town0 = (d: { dest: string }) => d.dest.split(' · ')[0];
  const list = FARMER_DEMAND.filter(d => (where === ALL_STATES || STATE_OF[town0(d)] === where) && (town === ANY_AREA || town0(d) === town));
  const [key, setKey] = useState(state);
  if (key !== state) { setKey(state); setAlerts(state !== 'alerts off'); }

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">Buyer demand</T>
        <T v="small" muted>Businesses looking for produce you sell. Send a quote; it becomes an order only if they accept.</T>
      </Rise>

      <Rise i={1}>
        <Card>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label="Buyers in"><Select label="State" options={stateOptions} value={where} onChange={v => { setWhere(v); setTown(ANY_AREA); }} /></Field></View>
            {where !== ALL_STATES && <View style={{ flex: 1 }}><Field label="Town or area"><Select label="Town or area" options={townsFor(where)} value={town} onChange={setTown} /></Field></View>}
          </Row>
        </Card>
      </Rise>
      {state !== 'empty' && !list.length && <Rise i={2}><Empty icon="search" title={`No requests in ${town === ANY_AREA ? where : town} right now`}>Try another state or all of Nigeria. You can also turn on alerts below.</Empty></Rise>}
      {state === 'empty' ? (
        <Rise i={1}><Empty icon="sparkle" title="No matching requests right now">When a buyer posts a request that fits your listings and area, it appears here. Confirming your stock weekly keeps you near the top.</Empty></Rise>
      ) : list.map((d, i) => (
        <Rise key={d.id} i={i + 1}>
          <Card onPress={() => nav.push('/farmer/demand-respond', d.state)}>
            <Row between>
              <Row gap={8}>
                <View style={{ width: 28, height: 28, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: d.urgent ? c.warnBg : c.sunken }}>
                  <Icon name={d.urgent ? 'clock' : 'sparkle'} size={15} color={d.urgent ? c.warn : c.ink2} />
                </View>
                <T v="xs" muted>{d.id} · {d.when}</T>
              </Row>
              <Status s={d.status} />
            </Row>
            <View style={{ gap: 2 }}>
              <T v="label">{d.qty} · {d.item}</T>
              <T v="xs" muted>{d.buyer} · {d.freq} · to {d.dest}</T>
            </View>
            <Row gap={6} style={{ alignItems: 'flex-start' }}><Icon name="check" size={14} color={c.ok} /><T v="xs" color={c.ok} style={{ flex: 1 }}>{d.match}</T></Row>
            <Row between>
              <Row gap={6}>{d.urgent && <Badge tone="warn">Urgent · you are in the first 3</Badge>}{!d.urgent && <T v="xs" muted>Quotes by {d.deadline}</T>}</Row>
              {d.status === 'New' && <T v="small" color={c.primaryInk} bold>Send a quote</T>}
            </Row>
          </Card>
        </Rise>
      ))}

      <Rise i={5} style={{ gap: 10 }}>
        <T v="h3">Alerts</T>
        <SwitchCard label="Tell me about matching requests" on={alerts} onChange={setAlerts} onText="Push and in-app. Each request is sent once." offText="You can still see requests here" />
        {alerts && <Card><Field label="Quiet hours" hint="Alerts wait until quiet hours end. Urgent requests too."><Select label="Quiet hours" options={QUIET} value={quiet} onChange={setQuiet} /></Field></Card>}
        {!alerts && <Alert tone="warn" icon="bell">With alerts off you may miss urgent requests, which go to the first 3 matching sellers.</Alert>}
      </Rise>
    </Screen>
  );
}
