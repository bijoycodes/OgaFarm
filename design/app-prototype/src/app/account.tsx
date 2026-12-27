/* Account and settings — one screen for every role, opened from the avatar menu.
   (Switching and adding roles, and signing out, are in the avatar menu itself.) */
import { router, Stack } from 'expo-router';
import { View } from 'react-native';
import { useLang } from '@/i18n/Language';
import { useAccount, useNav, useProto, useScreenState } from '@/proto/Proto';
import { Avatar, Card, LookSwitch, Rise, Row, T } from '@/ui/kit';
import { ListCard, ListRow } from '@/ui/market';
import { Screen } from '@/ui/screen';

const CONTACT: Record<string, [phone: string, email: string, address: string]> = {
  ngozi: ['+234 806 555 0142', 'ngozi.eze@example.com', 'Home · 14 Okpanam Road, Asaba'],
  emeka: ['+234 803 123 4567', 'emeka.okafor@example.com', 'Farm · Farm gate, Issele-Uku'],
  sunday: ['+234 802 441 9087', 'sunday.ike@example.com', 'Base · Issele-Uku, Delta']
};

export default function Account() {
  useScreenState('/account', 'Account and settings');
  const acct = useAccount();
  const { toast } = useProto();
  const { t, name } = useLang();
  const open = (x: string) => () => toast(t.opens.replace('{x}', x));
  const nav = useNav();
  const payee = (['farmer', 'supplier', 'transporter'] as const).find(r => acct.roles.includes(r));
  const [phone, email, address] = CONTACT[acct.key];
  return (
    <Screen>
      <Stack.Screen options={{ title: t.account }} />
      <Rise>
        <Card>
          <Row gap={14}>
            <Avatar initials={acct.initials} size={60} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="h3">{acct.name}</T>
              <T v="small" muted>{phone}</T>
              <T v="xs" muted>{email}</T>
            </View>
          </Row>
        </Card>
      </Rise>

      <Rise i={1} style={{ gap: 8 }}>
        <T v="eyebrow">{t.yourDetails}</T>
        <ListCard>
          <ListRow first icon="user" title={t.personal} sub={t.personalSub} onPress={open(t.personal)} />
          <ListRow icon="pin" title={t.addresses} sub={address} onPress={open(t.addresses)} />
          <ListRow icon="card" title={t.payMethods} sub={t.payMethodsSub} onPress={open(t.payMethods)} />
          {payee && <ListRow icon="wallet" title={t.payouts} sub={t.payoutsSub} onPress={() => nav.push(`/${payee}/payouts`, 'default')} />}
          <ListRow icon="coins" title={t.refunds} sub={t.refundsSub} onPress={() => nav.push('/refunds', 'default')} />
        </ListCard>
      </Rise>

      <Rise i={2} style={{ gap: 8 }}>
        <T v="eyebrow">{t.settings}</T>
        <ListCard>
          <ListRow first icon="chat" title={t.messages} sub={t.messagesSub} onPress={() => router.push('/messages' as never)} />
          <ListRow icon="bell" title={t.notifications} sub={t.notificationsSub} onPress={() => router.push('/notifications' as never)} />
          <ListRow icon="globe" title={t.language} sub={name} onPress={() => router.push('/language' as never)} />
          <ListRow icon="lock" title={t.security} onPress={open(t.security)} />
          <ListRow icon="shield" title={t.privacy} sub={t.privacySub} onPress={() => nav.push('/privacy', 'default')} />
        </ListCard>
      </Rise>

      <Rise i={3} style={{ gap: 8 }}>
        <T v="eyebrow">{t.appearance}</T>
        <LookSwitch />
      </Rise>

      <Rise i={4} style={{ gap: 8 }}>
        <ListCard>
          <ListRow first icon="chat" title={t.help} sub={t.helpSub} onPress={() => nav.push('/help', 'default')} />
          <ListRow icon="route" title={t.goods} sub={t.goodsSub} onPress={() => nav.push('/goods-advisory', 'Canada')} />
          <ListRow icon="doc" title={t.legal} sub={t.legalSub} onPress={() => nav.push('/legal', 'index')} />
          <ListRow icon="close" danger title={t.deleteAccount} onPress={() => nav.push('/delete-account', 'warning')} />
        </ListCard>
        <T v="xs" muted center>{t.operatedBy}</T>
        <T v="xs" muted center>{t.prototype}</T>
      </Rise>
    </Screen>
  );
}
