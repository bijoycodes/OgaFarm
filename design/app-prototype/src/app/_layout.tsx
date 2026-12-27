/* App root: fonts, splash, theme, native stack. Native sheets: the role menu, the language picker and the prototype "Screens" helper. */
import { Lora_500Medium, Lora_600SemiBold, Lora_600SemiBold_Italic } from '@expo-google-fonts/lora';
import { NunitoSans_400Regular, NunitoSans_600SemiBold, NunitoSans_700Bold, NunitoSans_800ExtraBold } from '@expo-google-fonts/nunito-sans';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScreensButton } from '@/components/ScreensButton';
import { LanguageProvider } from '@/i18n/Language';
import { ProtoProvider } from '@/proto/Proto';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { fonts, stackHeader } from '@/theme/tokens';
import { Toast } from '@/ui/screen';

SplashScreen.preventAutoHideAsync();

function Root() {
  const { c, scheme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, primary: c.primary, background: c.bg, card: c.card, text: c.ink, border: c.line, notification: c.harvestFill } };
  return (
    <NavThemeProvider value={navTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, headerTitleStyle: { fontFamily: fonts.bodyBold } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="buyer" />
          <Stack.Screen name="farmer" />
          <Stack.Screen name="transporter" />
          <Stack.Screen name="supplier" />
          <Stack.Screen name="farmowner" />
          <Stack.Screen name="jobseeker" />
          <Stack.Screen name="consultant" />
          <Stack.Screen name="messages" options={{ ...stackHeader(c), headerShown: true, title: 'Messages' }} />
          <Stack.Screen name="message-thread" options={{ ...stackHeader(c), headerShown: true, title: '' }} />
          <Stack.Screen name="notifications" options={{ ...stackHeader(c), headerShown: true, title: 'Notification settings' }} />
          <Stack.Screen name="account" options={{ ...stackHeader(c), headerShown: true, title: 'Account and settings' }} />
          <Stack.Screen name="legal" options={{ ...stackHeader(c), headerShown: true, title: 'Legal' }} />
          <Stack.Screen name="privacy" options={{ ...stackHeader(c), headerShown: true, title: 'Privacy and data' }} />
          <Stack.Screen name="refunds" options={{ ...stackHeader(c), headerShown: true, title: 'Refunds' }} />
          <Stack.Screen name="delete-account" options={{ ...stackHeader(c), headerShown: true, title: 'Delete account' }} />
          <Stack.Screen name="help" options={{ ...stackHeader(c), headerShown: true, title: 'Help and FAQ' }} />
          <Stack.Screen name="goods-advisory" options={{ ...stackHeader(c), headerShown: true, title: 'Goods advisory' }} />
          <Stack.Screen name="suspended" options={{ ...stackHeader(c), headerShown: true, title: 'Account restricted' }} />
          <Stack.Screen name="role-menu" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.62, 0.95], sheetGrabberVisible: true, sheetCornerRadius: 20, contentStyle: { backgroundColor: c.bg } }} />
          <Stack.Screen name="language" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.72, 0.95], sheetGrabberVisible: true, sheetCornerRadius: 20, contentStyle: { backgroundColor: c.bg } }} />
          <Stack.Screen name="screens" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.8, 1], sheetGrabberVisible: true, sheetCornerRadius: 20, contentStyle: { backgroundColor: c.bg } }} />
        </Stack>
        <ScreensButton />
        <Toast />
      </View>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Lora_500Medium, Lora_600SemiBold, Lora_600SemiBold_Italic, NunitoSans_400Regular, NunitoSans_600SemiBold, NunitoSans_700Bold, NunitoSans_800ExtraBold });
  useEffect(() => { if (loaded || error) SplashScreen.hideAsync(); }, [loaded, error]);
  if (!loaded && !error) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <ProtoProvider>
              <Root />
            </ProtoProvider>
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
