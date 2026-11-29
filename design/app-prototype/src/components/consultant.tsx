/* Consultant public profile body, used in the directory and on the consultant's own Profile tab. */
import { View } from 'react-native';
import type { CONSULTANTS } from '@/data/v5';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { Avatar, Badge, Card, Kv, Rise, Row, T, Verified } from '@/ui/kit';

export function ConsultantProfileBody({ x, verified = true }: { x: (typeof CONSULTANTS)[number]; verified?: boolean }) {
  const { c } = useTheme();
  return <>
    <Rise i={1}>
      <Card>
        <Row gap={14}>
          <Avatar initials={x.initials} size={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="h2">{x.name}</T>
            <Row gap={6} wrap>{verified ? <Verified /> : <Badge tone="warn" icon="clock">Pending</Badge>}{x.remote && <Badge icon="monitor">Video calls</Badge>}</Row>
          </View>
        </Row>
        <T v="small">{x.about}</T>
        <Kv rows={[['Speciality', x.spec], ['Based in', x.place], ['Experience', `${x.years} years`], ['Languages', x.langs], ['Rating', `★ ${x.rating} (${x.reviews} reviews)`]]} />
      </Card>
    </Rise>
    <Rise i={2}>
      <Card>
        <T v="h3">Services</T>
        {x.services.map(s => <Row key={s} gap={10}><Icon name="check" size={16} color={c.primaryInk} /><T v="small" style={{ flex: 1 }}>{s}</T></Row>)}
        <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="coins" size={15} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>{x.fee}. Fees and availability are agreed directly with the consultant.</T></Row>
      </Card>
    </Rise>
  </>;
}
