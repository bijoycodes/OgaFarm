/* Welcome: first screen of the app. Brand first — the full OgaFarm logo on the page itself (no photo, no box),
   then the promise, what OgaFarm is for (Buy · Sell · Deliver), the ways in, and why to trust it. */
import { router } from 'expo-router';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLang } from '@/i18n/Language';
import { useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size, space, tap } from '@/theme/tokens';
import { Icon, type IconName } from '@/ui/Icon';
import { Button, Press, Rise } from '@/ui/kit';
import { Logo } from '@/ui/Logo';
import { MAX_W } from '@/ui/screen';

export default function Welcome() {
  useScreenState('welcome', 'Welcome');
  const { c, scheme, toggle } = useTheme();
  const { setAccount } = useProto();
  const { t, name } = useLang();
  const roles: [IconName, string, string][] = [['basket', t.buyRole, t.buyLine], ['leaf', t.sellRole, t.sellLine], ['truck', t.deliverRole, t.deliverLine]];
  const trust: [IconName, string][] = [['shield', t.verifiedFarms], ['tag', t.farmerPrices], ['lock', t.securePayment]];
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const logoH = Math.round(Math.min(Math.max(height * 0.22, 140), 220));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }} showsVerticalScrollIndicator={false}>
        <View style={{ flex: 1, width: '100%', maxWidth: MAX_W, paddingHorizontal: space[5], paddingTop: insets.top + space[2], paddingBottom: insets.bottom + space[4], justifyContent: 'space-between', gap: space[4] }}>

          {/* Language on the left, day / night quietly in the right corner */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Press onPress={() => router.push('/language' as never)} label={`${t.language}: ${name}`} scaleTo={0.96}
              style={{ minHeight: tap, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: radius.ctl, borderWidth: 1, borderColor: c.line, backgroundColor: c.card }}>
              <Icon name="globe" size={18} color={c.primaryInk} />
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.sm, color: c.ink }}>{name}</Text>
              <Icon name="chevDown" size={14} color={c.muted} />
            </Press>
            <Press onPress={() => { haptic.select(); toggle(); }} label={scheme === 'dark' ? t.toDay : t.toNight} scaleTo={0.9}
              style={{ width: tap, height: tap, borderRadius: tap / 2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={scheme === 'dark' ? 'sun' : 'moon'} size={22} color={c.muted} />
            </Press>
          </View>

          {/* Brand + promise */}
          <View style={{ alignItems: 'center', gap: space[4] }}>
            <Rise i={0} style={{ alignItems: 'center', justifyContent: 'center' }}>
              {/* soft sun behind the emblem, echoing the logo */}
              <View pointerEvents="none" style={{ position: 'absolute', width: logoH * 1.15, height: logoH * 1.15, borderRadius: logoH, backgroundColor: c.primarySoft, opacity: 0.8 }} />
              <View pointerEvents="none" style={{ position: 'absolute', top: -logoH * 0.02, right: -logoH * 0.08, width: logoH * 0.42, height: logoH * 0.42, borderRadius: logoH, backgroundColor: c.harvestSoft }} />
              <Logo height={logoH} />
            </Rise>
            <Rise i={1} style={{ gap: 8, alignItems: 'center' }}>
              <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: size.xl + 2, lineHeight: 32, color: c.ink, textAlign: 'center' }}>
                {t.promise}{'\n'}{t.sellBefore}<Text style={{ fontFamily: fonts.displayItalic, color: c.primaryInk }}>{t.sell}</Text>{t.sellAfter}
              </Text>
              <Text style={{ fontFamily: fonts.body, fontSize: size.md, lineHeight: 23, color: c.muted, textAlign: 'center', maxWidth: 340 }}>
                {t.about}
              </Text>
            </Rise>
          </View>

          {/* What OgaFarm is for */}
          <Rise i={2}>
            <View style={{ flexDirection: 'row', borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, overflow: 'hidden' }}>
              {roles.map(([icon, title, line], i) => (
                <View key={title} accessible accessibilityLabel={`${title}: ${line}`}
                  style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 14, paddingHorizontal: 6, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.line }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: i === 1 ? c.harvestSoft : c.primarySoft }}>
                    <Icon name={icon} size={19} color={i === 1 ? c.harvest : c.primaryInk} />
                  </View>
                  <Text style={{ fontFamily: fonts.display, fontSize: size.md + 1, color: c.ink }}>{title}</Text>
                  <Text style={{ fontFamily: fonts.body, fontSize: size.xs, color: c.muted, textAlign: 'center' }}>{line}</Text>
                </View>
              ))}
            </View>
          </Rise>

          {/* Ways in + trust */}
          <Rise i={3} style={{ gap: 10 }}>
            <Button title={t.createAccount} onPress={() => router.push('/auth/signup')} />
            <Button title={t.signIn} variant="secondary" onPress={() => router.push('/auth/signin')} />
            <Button title={t.browse} variant="ghost" icon="search" onPress={() => { setAccount('ngozi'); router.replace('/buyer/browse'); }} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 6, marginTop: 2 }}>
              {trust.map(([i, label]) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Icon name={i} size={14} color={c.primaryInk} />
                  <Text style={{ fontFamily: fonts.bodySemi, fontSize: size.xs, color: c.ink2 }}>{label}</Text>
                </View>
              ))}
            </View>
          </Rise>
        </View>
      </ScrollView>
    </View>
  );
}
