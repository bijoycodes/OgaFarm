/* Help and FAQ (all roles, client reply 7): questions grouped by topic (tap to open), search, contact support,
   official social media accounts and policies. States: default (first answer open), all answers (every answer open). */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Linking, TextInput, View } from 'react-native';
import { FAQ, SOCIAL, SUPPORT_EMAIL, SUPPORT_WHATSAPP, WEBSITE } from '@/data/faq';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Button, Card, Empty, Press, Rise, Row, T } from '@/ui/kit';
import { ListCard, ListRow } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function Help() {
  const { c } = useTheme();
  const nav = useNav();
  const { toast } = useProto();
  const [state] = useScreenState('/help', 'Help and FAQ', ['default', 'all answers']);
  const all = state === 'all answers';
  const [open, setOpen] = useState<string[]>([FAQ[0].items[0].q]);
  const [q, setQ] = useState('');
  const go = (url: string) => Linking.openURL(url).catch(() => toast(`Opens ${url}`));
  const query = q.trim().toLowerCase();
  const groups = FAQ.map(g => ({ ...g, items: g.items.filter(i => !query || `${i.q} ${i.a}`.toLowerCase().includes(query)) })).filter(g => g.items.length);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Help and FAQ' }} />
      <Rise style={{ gap: 4 }}>
        <T v="h1">How can we help?</T>
        <T v="small" muted>Answers to common questions. Still stuck? Contact our support team below.</T>
      </Rise>

      <Rise i={1}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.card }}>
          <Icon name="search" size={18} color={c.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search questions" placeholderTextColor={c.muted} accessibilityLabel="Search questions"
            style={{ flex: 1, minHeight: 48, fontFamily: fonts.body, fontSize: size.md, color: c.ink }} />
        </View>
      </Rise>

      {groups.length === 0 && <Rise><Empty icon="search" title="No answer found">Try other words, or email {SUPPORT_EMAIL}.</Empty></Rise>}

      {groups.map((g, gi) => (
        <Rise key={g.title} i={Math.min(gi + 2, 6)} style={{ gap: 8 }}>
          <T v="eyebrow">{g.title}</T>
          <ListCard>
            {g.items.map((it, i) => {
              const shown = all || !!query || open.includes(it.q);
              return (
                <View key={it.q} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                  <Press onPress={() => { haptic.select(); setOpen(v => v.includes(it.q) ? v.filter(x => x !== it.q) : [...v, it.q]); }} label={it.q} selected={shown} scaleTo={0.99}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 14, paddingVertical: 10 }}>
                    <T v="label" style={{ flex: 1 }}>{it.q}</T>
                    <View style={{ transform: [{ rotate: shown ? '90deg' : '0deg' }] }}><Icon name="chev" size={16} color={c.muted} /></View>
                  </Press>
                  {shown && <T v="small" muted style={{ paddingHorizontal: 14, paddingBottom: 14, marginTop: -4 }}>{it.a}</T>}
                </View>
              );
            })}
          </ListCard>
        </Rise>
      ))}

      <Rise i={6}>
        <Card>
          <T v="h3">Still need help?</T>
          <T v="small" muted>Email us your order number and what happened. Every complaint gets a reference number.</T>
          <Button title={`Contact support · ${SUPPORT_EMAIL}`} icon="mail" onPress={() => go(`mailto:${SUPPORT_EMAIL}`)} />
          <Button title={`WhatsApp · ${SUPPORT_WHATSAPP.label}`} icon="whatsapp" variant="secondary" onPress={() => go(SUPPORT_WHATSAPP.url)} />
          <T v="xs" muted center>WhatsApp is for text messages only, no calls.</T>
        </Card>
      </Rise>

      <Rise i={6} style={{ gap: 8 }}>
        <T v="eyebrow">Official OgaFarm accounts</T>
        <ListCard>
          {SOCIAL.map((s, i) => <ListRow key={s.name} first={i === 0} icon="share" title={s.name} sub={s.handle} onPress={() => go(s.url)} />)}
          <ListRow icon="monitor" title="Website" sub={WEBSITE} onPress={() => go(`https://${WEBSITE}`)} />
        </ListCard>
        <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="shield" size={14} color={c.muted} /><T v="xs" muted style={{ flex: 1 }}>These are our only official accounts. We never ask for your password, codes or bank PIN.</T></Row>
      </Rise>

      <Rise i={6}>
        <ListCard><ListRow first icon="doc" title="Legal and policies" sub="Terms, privacy, billing, refunds, payments" onPress={() => nav.push('/legal', 'index')} /></ListCard>
      </Rise>
    </Screen>
  );
}
