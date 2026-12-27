/* Language picker (native sheet), opened from Welcome and from Account and settings. Picking a language applies it and closes the sheet. */
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLang } from '@/i18n/Language';
import { LANGS, type Lang } from '@/i18n/strings';
import { haptic } from '@/proto/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, size, space } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Press, T } from '@/ui/kit';

export default function Language() {
  const { c } = useTheme();
  const { lang, setLang, t } = useLang();
  const insets = useSafeAreaInsets();
  const pick = (l: Lang) => { haptic.select(); setLang(l); if (router.canGoBack()) router.back(); else router.replace('/auth/welcome'); };
  return (
    <ScrollView contentContainerStyle={{ padding: space[4], paddingTop: space[5], paddingBottom: insets.bottom + space[5], gap: space[4] }}>
      <View style={{ gap: 4 }}>
        <T v="h3">{t.chooseLanguage}</T>
        <T v="small" muted>{t.languageNote}</T>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel={t.language} style={{ gap: 8 }}>
        {LANGS.map(l => {
          const on = l.key === lang;
          return (
            <Press key={l.key} onPress={() => pick(l.key)} role="radio" selected={on} label={l.name === l.english ? l.name : `${l.name}, ${l.english}`} scaleTo={0.99}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.lg, borderWidth: 1, borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.card }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.md, color: c.ink }}>{l.name}</Text>
                {l.name !== l.english && <Text style={{ fontFamily: fonts.body, fontSize: size.xs, color: c.muted }}>{l.english}</Text>}
              </View>
              {on && <Icon name="check" size={20} color={c.primaryInk} weight="bold" />}
            </Press>
          );
        })}
      </View>
    </ScrollView>
  );
}
