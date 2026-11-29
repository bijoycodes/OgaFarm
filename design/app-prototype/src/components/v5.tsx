/* V5 shared pieces: notification list, job card, job safety notice, consultant and market cards. */
import { Text, View } from 'react-native';
import type { AppRole } from '@/data/roles';
import { naira } from '@/data/sample';
import type { CONSULTANTS, Job, MARKETS } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon, type IconName } from '@/ui/Icon';
import { Alert, Avatar, Badge, Card, Empty, Press, Rise, Row, Status, T, TextLink, Verified } from '@/ui/kit';
import { ListCard } from '@/ui/market';
import { Screen, TabHeader } from '@/ui/screen';
import { useState } from 'react';

type Note = { icon: IconName; title: string; body: string; when: string; unread: boolean; href?: string; state?: string };

/** Notifications tab for a role. States: default, empty. */
export function NotesTab({ role, notes, emptyText }: { role: AppRole; notes: Note[]; emptyText: string }) {
  const { c } = useTheme();
  const [state] = useScreenState(`/${role}/alerts`, 'Notifications', ['default', 'empty']);
  const [read, setRead] = useState<string[]>([]);
  const nav = useNav();
  const unread = notes.filter(n => n.unread && !read.includes(n.title)).length;
  return (
    <Screen tabs refresh header={<TabHeader role={role} title="Notifications" />}>
      {state === 'default' && unread > 0 && (
        <Row between><T v="small" muted>{unread} new</T><TextLink title="Mark all read" onPress={() => { haptic.success(); setRead(notes.map(n => n.title)); }} /></Row>
      )}
      {state === 'empty' ? <Rise><Empty icon="bell" title="You are all caught up">{emptyText}</Empty></Rise> : (
        <Rise>
          <ListCard>
            {notes.map((n, i) => {
              const isNew = n.unread && !read.includes(n.title);
              return (
                <Press key={n.title} onPress={() => { setRead(r => [...r, n.title]); if (n.href) nav.push(n.href, n.state); }} label={`${isNew ? 'New: ' : ''}${n.title}. ${n.body}`} scaleTo={0.99}
                  style={{ flexDirection: 'row', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.line, backgroundColor: isNew ? c.primarySoft : 'transparent' }}>
                  <View style={{ width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: isNew ? c.card : c.sunken }}><Icon name={n.icon} size={20} color={isNew ? c.primaryInk : c.muted} /></View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: size.sm, color: c.ink }}>{n.title}</Text>
                      {isNew && <Badge tone="gold" align="center">New</Badge>}
                    </View>
                    <T v="small" muted>{n.body}</T>
                    <T v="xs" muted>{n.when}</T>
                  </View>
                </Press>
              );
            })}
          </ListCard>
        </Rise>
      )}
    </Screen>
  );
}

/** "Never pay to get a job" (BR-JOB-05). */
export function SafetyNotice() {
  return <Alert tone="warn" icon="shield" title="Never pay to get a job">Real employers on OgaFarm never ask for a registration, form or training fee. If anyone does, do not pay. Report the job.</Alert>;
}

export function JobCard({ j, onPress, right }: { j: Job; onPress: () => void; right?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress}>
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <Avatar initials={j.initials} size={44} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="label">{j.title}</T>
          <Row gap={6} wrap><T v="xs" muted>{j.employer}</T>{j.verified && <Icon name="shield" size={13} color={c.ok} label="Verified employer" />}</Row>
          <T v="xs" muted>{j.place} · {j.km}</T>
        </View>
        {right}
      </Row>
      <Row between style={{ alignItems: 'flex-end' }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.md, color: c.ink, fontVariant: ['tabular-nums'] }}>{naira(j.pay)} <Text style={{ fontFamily: fonts.body, fontSize: size.sm, color: c.muted }}>{j.per}</Text></Text>
        <Row gap={6}><Badge>{j.type}</Badge></Row>
      </Row>
      <Row gap={6}><Icon name="calendar" size={14} color={c.muted} /><T v="xs" muted>Starts {j.start} · apply by {j.deadline} · {j.workers} {j.workers === 1 ? 'worker' : 'workers'}</T></Row>
    </Card>
  );
}

export function ConsultantCard({ x, onPress }: { x: (typeof CONSULTANTS)[number]; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress}>
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <Avatar initials={x.initials} size={48} />
        <View style={{ flex: 1, gap: 2 }}>
          <Row gap={6} wrap><T v="label">{x.name}</T><Verified /></Row>
          <T v="xs" muted>{x.spec}</T>
          <T v="xs" muted>{x.place}{x.remote ? ' · video calls' : ''} · {x.years} years · ★ {x.rating} ({x.reviews})</T>
        </View>
        <Icon name="chev" size={16} color={c.muted} />
      </Row>
      <T v="small" muted numberOfLines={2}>{x.about}</T>
      <T v="xs" color={c.primaryInk} bold>{x.fee}</T>
    </Card>
  );
}

export function MarketCard({ m, icon, onPress }: { m: (typeof MARKETS)[number]; icon: IconName; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress}>
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={22} color={c.primaryInk} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="label">{m.name}</T>
          <T v="xs" muted>{m.type} · {m.town} · {m.km}</T>
          <Row gap={6}><Icon name="calendar" size={13} color={c.muted} /><T v="xs" muted>{m.days}</T></Row>
        </View>
        <Status s={m.status} />
      </Row>
      <T v="xs" muted numberOfLines={1}>{m.products.join(' · ')}</T>
    </Card>
  );
}
