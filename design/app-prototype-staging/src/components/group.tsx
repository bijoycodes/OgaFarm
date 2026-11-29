/* V4 shared pieces: funding progress bar, group cards, rescue cards, share box. */
import type { ReactNode } from 'react';
import { Text, View, type ImageSourcePropType } from 'react-native';
import { naira } from '@/data/sample';
import { saving, type Rescue } from '@/data/group';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Badge, Button, Card, Press, Row, Status, T } from '@/ui/kit';
import { Photo, shareLink } from '@/ui/market';
import { useProto } from '@/proto/Proto';

/** Funding progress: members paid of target, with the farmer's cap marked. */
export function FundBar({ paid, target, cap, label = 'paid' }: { paid: number; target: number; cap?: number; label?: string }) {
  const { c } = useTheme();
  const max = cap ?? target, pct = Math.min(1, paid / max), tgt = target / max;
  const done = paid >= target;
  return (
    <View accessible accessibilityLabel={`${paid} of ${target} shares ${label}`} style={{ gap: 6 }}>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: c.sunken, overflow: 'hidden' }}>
        <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: 5, backgroundColor: done ? c.ok : c.primary }} />
        {cap && <View style={{ position: 'absolute', left: `${tgt * 100}%`, top: 0, bottom: 0, width: 2, backgroundColor: c.ink2 }} />}
      </View>
      <Row between>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.sm, color: c.ink, fontVariant: ['tabular-nums'] }}>{paid} of {target} shares {label}</Text>
        {cap ? <T v="xs" muted>Room for {cap - paid > 0 ? cap - paid : 0} more</T> : null}
      </Row>
    </View>
  );
}

/** Price with the usual price struck through and the saving. */
export function PriceCut({ price, usual, unit, big }: { price: number; usual: number; unit: string; big?: boolean }) {
  const { c } = useTheme();
  return (
    <Row gap={8} wrap style={{ alignItems: 'baseline' }}>
      <Text style={{ fontFamily: fonts.display, fontSize: big ? size.x2 : size.lg, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(price)}<Text style={{ fontFamily: fonts.body, fontSize: size.sm, color: c.muted }}> / {unit}</Text></Text>
      <Text style={{ fontFamily: fonts.body, fontSize: size.sm, color: c.muted, textDecorationLine: 'line-through' }} accessibilityLabel={`Usually ${naira(usual)}`}>{naira(usual)}</Text>
      <Badge tone="gold">Save {saving({ price, usual })}%</Badge>
    </Row>
  );
}

/** Sell-by countdown pill. Urgent under 12 hours. */
export function SellBy({ r }: { r: Pick<Rescue, 'sellBy' | 'hoursLeft'> }) {
  const urgent = r.hoursLeft <= 12;
  return <Badge tone={urgent ? 'danger' : 'warn'} icon="clock">{urgent ? `${r.hoursLeft} h left` : `Sell by ${r.sellBy}`}</Badge>;
}

/** Rescue listing card (list and browse strip). */
export function RescueCard({ r, onPress, compact }: { r: Rescue; onPress: () => void; compact?: boolean }) {
  const { c } = useTheme();
  if (compact) return (
    <Press onPress={onPress} label={`${r.name}, ${naira(r.price)} per ${r.unit}, save ${saving(r)}%`} scaleTo={0.97}
      style={{ width: 168, borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, overflow: 'hidden' }}>
      <View><Photo src={r.img} ratio={4 / 3} rounded={0} /><View style={{ position: 'absolute', top: 8, left: 8 }}><Badge tone="gold">−{saving(r)}%</Badge></View></View>
      <View style={{ padding: 10, gap: 4 }}>
        <T v="label" numberOfLines={1}>{r.name}</T>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.sm, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(r.price)}<Text style={{ fontFamily: fonts.body, color: c.muted }}> / {r.unit}</Text></Text>
        <T v="xs" muted numberOfLines={1}>{r.type} · {r.hoursLeft <= 48 ? `${r.hoursLeft} h left` : `by ${r.sellBy.split(',')[0]}`}</T>
      </View>
    </Press>
  );
  return (
    <Card onPress={onPress}>
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <Photo src={r.img} ratio={1} style={{ width: 84 }} label={r.name} />
        <View style={{ flex: 1, gap: 4 }}>
          <Row gap={6} wrap><Badge>{r.type}</Badge><SellBy r={r} /></Row>
          <T v="label">{r.name}</T>
          <T v="xs" muted>{r.farm} · {r.km} · {r.left} {r.units} left</T>
        </View>
      </Row>
      <PriceCut price={r.price} usual={r.usual} unit={r.unit} />
      <T v="small" muted numberOfLines={2}>{r.condition}</T>
    </Card>
  );
}

/** Group card for lists. */
export function GroupCard({ g, onPress, right }: { g: { title: string; item: string; img: ImageSourcePropType; joined: number; target: number; deadline: string; status?: string; role?: string }; onPress: () => void; right?: ReactNode }) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress}>
      <Row gap={12}>
        <Photo src={g.img} ratio={1} style={{ width: 56 }} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="label" numberOfLines={2}>{g.title}</T>
          <T v="xs" muted>{g.item}</T>
        </View>
        {g.status ? <Status s={g.status} /> : null}
      </Row>
      {g.status !== 'Cancelled' && <FundBar paid={g.joined} target={g.target} label={g.status === 'Completed' ? 'collected' : 'paid'} />}
      <Row between>
        <Row gap={6}><Icon name={g.status === 'Cancelled' ? 'coins' : 'clock'} size={14} color={c.muted} /><T v="xs" muted>{g.deadline}{g.role ? ` · ${g.role}` : ''}</T></Row>
        {right ?? <Icon name="chev" size={16} color={c.muted} />}
      </Row>
    </Card>
  );
}

/** Share box for a group link. */
export function ShareGroup({ url, title }: { url: string; title: string }) {
  const { c } = useTheme();
  const { toast } = useProto();
  return (
    <Card tone="soft">
      <Row gap={10}>
        <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="users" size={20} color={c.primaryInk} /></View>
        <View style={{ flex: 1 }}><T v="label">Invite people to join</T><T v="xs" muted numberOfLines={1}>{url}</T></View>
      </Row>
      <Row gap={10}>
        <Button title="WhatsApp" icon="whatsapp" variant="secondary" small onPress={() => shareLink(title, `https://${url}`, toast)} style={{ flex: 1 }} />
        <Button title="Copy link" icon="copy" variant="secondary" small onPress={() => toast('Link copied')} style={{ flex: 1 }} />
      </Row>
      <T v="xs" muted>Anyone with the link can see the group. They sign in to join and pay their own share.</T>
    </Card>
  );
}
