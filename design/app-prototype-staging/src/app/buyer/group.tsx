/* Buyer · Group page, shared as /group/{id} (F10 R2–R4, S08). Funding progress and deadline, the farmer-approved
   pickup point, members and who has paid, share, and the group states open → funded → sourcing → fulfilment →
   completed | cancelled (BR-GRP-03). Cancelled groups give every member a full refund (client reply §6, BR-GRP-04, BR-GRP-05).
   States: waiting for farmer, open, invite, funded, fulfilment, completed, cancelled. */
import { Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { FundBar, PriceCut, ShareGroup } from '@/components/group';
import { GROUP as G, MEMBERS } from '@/data/group';
import { naira } from '@/data/sample';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Alert, Avatar, Badge, Button, Card, Divider, IconButton, Kv, Rise, Row, Status, T, TextLink, Timeline, Verified } from '@/ui/kit';
import { CodeCard, Photo, shareLink, Who } from '@/ui/market';
import { Screen } from '@/ui/screen';

const STATES = ['waiting for farmer', 'open', 'invite', 'funded', 'fulfilment', 'completed', 'cancelled'] as const;
const STATUS: Record<(typeof STATES)[number], string> = {
  'waiting for farmer': 'Pending review', open: 'Open', invite: 'Open', funded: 'Funded', fulfilment: 'Ready for pickup', completed: 'Completed', cancelled: 'Cancelled'
};

export default function Group() {
  const { c } = useTheme();
  const [state, setState] = useScreenState('/buyer/group', 'Group order', [...STATES]);
  const nav = useNav();
  const { toast } = useProto();
  const st = state as (typeof STATES)[number];
  const waiting = state === 'waiting for farmer', invite = state === 'invite', cancelled = state === 'cancelled';
  const live = state === 'open' || invite;
  const members = state === 'open' || invite ? MEMBERS : state === 'cancelled' ? MEMBERS.slice(0, 5) : [...MEMBERS.map(m => ({ ...m, paid: true })), { name: 'Bayo Ade', initials: 'BA', share: 1, paid: true }, { name: 'Esther Ojo', initials: 'EO', share: 2, paid: true }];
  const paid = members.filter(m => m.paid).reduce((n, m) => n + m.share, 0);
  const share = G.perMember * G.price;
  const step = { 'waiting for farmer': 0, open: 1, invite: 1, funded: 2, fulfilment: 4, completed: 5, cancelled: 0 }[st];
  const share$ = () => shareLink(`Join our group order on OgaFarm: ${G.title}`, `https://${G.url}`, toast);

  const footer = waiting ? <Button title="Cancel this request" variant="ghost" onPress={() => { toast('Request withdrawn'); nav.replace('/buyer/groups'); }} />
    : invite ? <Row gap={12}>
        <View style={{ flex: 1 }}><T v="xs" muted>Your share · {G.perMember} kg</T><Text style={{ fontFamily: fonts.display, fontSize: size.xl, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(share)}</Text></View>
        <Button title="Join and pay" icon="users" onPress={() => nav.push('/buyer/group-join', 'default')} style={{ flex: 1.3 }} />
      </Row>
    : state === 'open' ? <Row gap={10}>
        <Button title="Remind" icon="bell" variant="secondary" onPress={() => { haptic.success(); toast('Reminder sent to Funmi Adebayo'); }} style={{ flex: 1 }} />
        <Button title="Invite" icon="share" onPress={share$} style={{ flex: 1 }} />
      </Row>
    : state === 'fulfilment' ? <Button title="Get directions" icon="map" variant="secondary" onPress={() => toast('Opening maps…')} />
    : state === 'completed' ? <Button title="Review the farm" icon="star" onPress={() => nav.push('/buyer/review', 'default')} />
    : cancelled ? <Button title="Start a new group" icon="plus" variant="secondary" onPress={() => nav.push('/buyer/group-new', 'default')} />
    : undefined;

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: G.id, headerRight: waiting || cancelled ? undefined : () => <IconButton icon="share" label="Share group" onPress={share$} /> }} />

      <Rise>
        <View>
          <Photo src={G.img} ratio={16 / 9} label={G.item} />
          <View style={{ position: 'absolute', top: 10, left: 10 }}><Status s={STATUS[st]} /></View>
        </View>
      </Rise>
      <Rise i={1} style={{ gap: 6 }}>
        <Row gap={6} wrap><Badge icon="users">Group order</Badge>{state === 'open' && <Badge tone="gold">You organise this</Badge>}</Row>
        <T v="h2">{G.title}</T>
        <T v="small" muted>{G.item} · {G.perMember} kg each · from {G.farm}</T>
        {!waiting && <PriceCut price={G.price} usual={G.usual} unit={G.unit} />}
      </Rise>

      {/* Status-specific message */}
      {waiting && <Rise i={2}><Alert tone="warn" icon="clock" title="Waiting for the farmer">Okafor Family Farm sets the group price and approves your collection point, usually within a day. You can invite people once it is approved.</Alert></Rise>}
      {invite && <Rise i={2}><Alert tone="info" icon="users" title="Ngozi Eze invited you">Join to get {G.perMember} kg at the group price. You pay only your own share. If the group does not fill by {G.deadline}, you are refunded in full.</Alert></Rise>}
      {state === 'funded' && <Rise i={2}><Alert tone="ok" icon="check" title="The group is full">14 shares paid. The farm is picking and packing. New members can no longer join: the farm has no more stock for this group.</Alert></Rise>}
      {state === 'fulfilment' && <Rise i={2}><CodeCard label="Your pickup code" code="7316" note={`Your own code: every member has one. Show it at the collection point on ${G.date}, 9–11 am. Can’t come? Send someone with this code. Check your share before you give it.`} /></Rise>}
      {state === 'completed' && <Rise i={2}><Alert tone="ok" icon="check" title="Collected on Sat 6 Dec">All 14 shares were collected. Thanks for buying together.</Alert></Rise>}
      {cancelled && <Rise i={2}><Alert tone="danger" icon="coins" title="Cancelled: the group did not fill">Only 6 of 12 shares were paid by {G.deadline}. Everyone who paid gets their money back.</Alert></Rise>}

      {/* Funding and deadline */}
      {(live || state === 'funded') && (
        <Rise i={3}>
          <Card>
            <Row between><T v="h3">Funding</T>{live && <Badge tone="warn" icon="clock">Closes {G.deadline}</Badge>}</Row>
            <FundBar paid={state === 'funded' ? 14 : paid} target={G.target} cap={G.cap} />
            <T v="xs" muted>{live ? `Needs ${G.target - paid} more paid shares. The farm can supply up to ${G.cap} shares; after that the group is closed.` : 'Target reached and capped at the farm’s stock. Payments are held by our payment provider until collection.'}</T>
          </Card>
        </Rise>
      )}

      {cancelled && (
        <Rise i={3}>
          <Card>
            <T v="h3">Your refund</T>
            <Kv rows={[['You paid', naira(share)], ['Refund', `${naira(share)} · full refund`], ['To', 'Card ending 4417 (the way you paid)'], ['Status', <Status key="s" s="Refund started" />]]} />
            <T v="xs" muted>The group did not fill by the deadline, so every member gets a full refund. Refunds start within 5 business days, then your bank’s time.</T>
            <TextLink title="Track this refund" onPress={() => nav.push('/refunds', 'default')} />
          </Card>
        </Rise>
      )}

      {/* Collection */}
      <Rise i={4}>
        <Card>
          <T v="h3">Collection</T>
          <Row gap={10} style={{ alignItems: 'flex-start' }}>
            <Icon name="pin" size={20} color={c.primaryInk} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="label">{G.point}</T>
              <T v="xs" muted>{waiting ? 'Suggested by you · waiting for the farmer' : `${G.date} · ${G.pointSub}`}</T>
            </View>
          </Row>
          {!waiting && <Row gap={6}><Badge tone="ok" icon="check">Farmer approved</Badge><Badge>Free collection</Badge></Row>}
        </Card>
      </Rise>

      {/* Farm */}
      <Rise i={5}>
        <Card onPress={() => nav.push('/buyer/storefront?farm=okafor', 'default')}>
          <Who initials={G.farmInitials} name={G.farm} sub="Issele-Uku, Delta State · ★ 4.8 (23)" right={<T v="small" color={c.primaryInk} bold>Visit</T>} />
          <Verified />
        </Card>
      </Rise>

      {/* Members */}
      {!waiting && (
        <Rise i={6}>
          <Card>
            <Row between><T v="h3">Members</T><T v="xs" muted>{members.length} people · {members.reduce((n, m) => n + m.share, 0)} shares</T></Row>
            {members.map((m, i) => (
              <View key={m.name}>
                {i > 0 && <Divider />}
                <Row gap={10} style={{ paddingTop: i ? 10 : 0 }}>
                  <Avatar initials={m.initials} size={34} />
                  <View style={{ flex: 1 }}>
                    <T v="label">{invite && !m.organiser ? `${m.name.split(' ')[0]} ${m.name.split(' ')[1][0]}.` : m.name}{m.me && !invite ? ' (you)' : ''}</T>
                    <T v="xs" muted>{m.organiser ? 'Organiser · ' : ''}{m.share} {m.share === 1 ? 'share' : 'shares'}</T>
                  </View>
                  {cancelled ? <Badge tone="info" icon="coins">Refunded</Badge> : m.paid ? <Badge tone="ok" icon="check">Paid</Badge> : <Badge tone="warn">Not paid</Badge>}
                </Row>
              </View>
            ))}
            <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="lock" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>Members see first names only. Each person pays their own share through our payment provider. Nobody collects money for others.</T></Row>
          </Card>
        </Rise>
      )}

      {state === 'open' && <Rise i={7}><ShareGroup url={G.url} title={G.title} /></Rise>}

      {/* Progress */}
      {!cancelled && (
        <Rise i={8}>
          <Card>
            <T v="h3">Progress</T>
            <Timeline steps={[['Open', waiting ? 'After the farmer approves' : `Join by ${G.deadline}`], ['Funded', step >= 2 ? '14 shares paid' : `${G.target} shares needed`], ['Farm prepares', step >= 2 ? 'Picking and packing' : ''], ['Ready for pickup', G.date], ['Completed', step >= 5 ? 'All collected' : '']]} done={step} />
          </Card>
        </Rise>
      )}

      {state === 'open' && <Button title="Cancel the group" variant="ghost" onPress={() => { setState('cancelled'); toast('Group cancelled. Everyone who paid gets a full refund.'); }} />}
      {invite && <T v="xs" muted center>You can leave before the group is full and get your money back.</T>}
    </Screen>
  );
}
