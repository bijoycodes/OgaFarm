/* Consultant · Home: verification status, then messages from farmers, profile views and reviews.
   Pending applications are never searchable (F14 R2). States: verified, pending, needs more info. */
import { View } from 'react-native';
import { useNav, useScreenState } from '@/proto/Proto';
import { Alert, Avatar, Badge, Button, Card, Checklist, Rise, Row, Stat, StatGrid, T, TextLink } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

const ASKS = [
  { who: 'Emeka Okafor', initials: 'EO', farm: 'Okafor Family Farm', text: 'Yellow leaves on tomato plants, spreading fast.', when: '35 min ago', isNew: true },
  { who: 'Grace Ufuoma', initials: 'GU', farm: 'Delta Poultry', text: 'Can you plan maize for layer feed next season?', when: 'Yesterday', isNew: false }
];

export default function ConsultantHome() {
  const [state] = useScreenState('/consultant/home', 'Consultant dashboard', ['verified', 'pending', 'needs more info']);
  const nav = useNav();
  return (
    <Screen tabs refresh header={<TabHeader role="consultant" title={state === 'verified' ? 'Good morning, Adaeze' : 'Your application'} subtitle={state === 'verified' ? 'Crop agronomy and plant health · Asaba' : undefined} />}>
      {state === 'pending' ? <>
        <Rise><Alert tone="warn" icon="clock" title="We are checking your credentials">Sent 28 Nov. Usually 3 to 5 business days. You are not in the directory yet.</Alert></Rise>
        <Rise i={1}><Card><Checklist items={[['Application sent', true], ['ID checked', true], ['Degree or certificate checked', false], ['Profile live in the directory', false]]} /></Card></Rise>
        <Rise i={2}><Button title="Preview my public profile" variant="secondary" onPress={() => nav.replace('/consultant/profile', 'preview')} /></Rise>
      </> : state === 'needs more info' ? <>
        <Rise><Alert tone="danger" icon="alert" title="We need a clearer certificate" action={<View style={{ marginTop: 6 }}><TextLink title="Upload again" onPress={() => nav.push('/consultant/apply', 'default')} /></View>}>The photo of your BSc certificate is blurred. Upload a clear photo or a PDF scan.</Alert></Rise>
        <Rise i={1}><Card><Checklist items={[['Application sent', true], ['ID checked', true], ['Degree or certificate checked', false]]} /></Card></Rise>
      </> : <>
        <StatGrid>
          <Stat i={0} icon="chat" gold label="New questions" value="1" sub="Reply within a day" />
          <Stat i={1} icon="eye" label="Profile views" value="46" sub="This week" />
          <Stat i={2} icon="star" label="Rating" value="4.9" sub="18 reviews" />
          <Stat i={3} icon="users" label="Farms helped" value="31" />
        </StatGrid>
        <Rise i={4} style={{ gap: 8 }}>
          <Row between><T v="h3">Questions from farmers</T><TextLink title="All messages" onPress={() => nav.push('/messages', 'default')} /></Row>
          {ASKS.map(a => (
            <Card key={a.who} onPress={() => nav.push('/message-thread', 'default')}>
              <Row gap={12}>
                <Avatar initials={a.initials} size={40} />
                <View style={{ flex: 1 }}><T v="label">{a.who}</T><T v="xs" muted>{a.farm} · {a.when}</T></View>
                {a.isNew && <Badge tone="gold">New</Badge>}
              </Row>
              <T v="small" muted>{a.text}</T>
            </Card>
          ))}
        </Rise>
        <Rise i={5}><Alert tone="info" icon="info">Fees and visits are agreed between you and the farmer. OgaFarm does not take a cut.</Alert></Rise>
      </>}
    </Screen>
  );
}
