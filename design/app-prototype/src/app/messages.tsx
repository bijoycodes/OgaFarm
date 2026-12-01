/* Messages inbox for any role (F16 R3): conversations between the parties of an order, quote, delivery, job or
   consultant request. History is kept. States: default, empty. */
import { View } from 'react-native';
import { THREADS } from '@/data/v5';
import { useNav, useScreenState } from '@/proto/Proto';
import { useTheme } from '@/theme/ThemeProvider';
import { Avatar, Badge, Empty, Press, Rise, Row, T } from '@/ui/kit';
import { ListCard } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function Messages() {
  const { c } = useTheme();
  const [state] = useScreenState('/messages', 'Messages', ['default', 'empty']);
  const nav = useNav();
  return (
    <Screen>
      {state === 'empty' ? <Rise><Empty icon="chat" title="No messages yet">When you order, ask for a quote or apply for a job, you can message the other side here.</Empty></Rise> : <>
        <Rise>
          <ListCard>
            {THREADS.map((t, i) => (
              <Press key={t.id} onPress={() => nav.push('/message-thread', t.id === 't3' ? 'supplier quote' : 'default')} label={`${t.who}, ${t.about}. ${t.last}${t.unread ? `, ${t.unread} unread` : ''}`} scaleTo={0.99}
                style={{ flexDirection: 'row', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <Avatar initials={t.initials} size={44} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Row between><T v="label" numberOfLines={1} style={{ flex: 1 }}>{t.who}</T><T v="xs" muted>{t.when}</T></Row>
                  <T v="xs" muted numberOfLines={1}>{t.kind} · {t.about}</T>
                  <Row gap={8}><T v="small" muted={!t.unread} bold={!!t.unread} numberOfLines={1} style={{ flex: 1 }}>{t.last}</T>{t.unread > 0 && <Badge tone="gold" align="center">{String(t.unread)}</Badge>}</Row>
                </View>
              </Press>
            ))}
          </ListCard>
        </Rise>
        <T v="xs" muted center>Keep payments on OgaFarm. Never send money to a number shared in chat.</T>
      </>}
    </Screen>
  );
}
