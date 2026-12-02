/* Privacy and data (all roles): tracking choices (Cookie policy §2–3, off by default), data requests (Privacy §11:
   download a copy, fix my details, withdraw consent), and the way to delete the account. States: default, request sent. */
import { Stack } from 'expo-router';
import { useState } from 'react';
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { Alert, Rise, Status, SwitchCard, T, TextLink } from '@/ui/kit';
import { ListCard, ListRow } from '@/ui/market';
import { Screen } from '@/ui/screen';

export default function Privacy() {
  const [state, setState] = useScreenState('/privacy', 'Privacy and data', ['default', 'request sent']);
  const nav = useNav();
  const { toast } = useProto();
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  const sent = state === 'request sent';
  const request = (what: string) => { haptic.success(); setState('request sent'); toast(`${what} request sent. We reply within 5 business days.`); };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Privacy and data' }} />
      {sent && <Rise><Alert tone="ok" icon="check" title="Request received · PRV-0412">We will confirm it is you, then reply within 5 business days. Your copy is ready within 30 days, usually much sooner. We email you a secure link.</Alert></Rise>}

      <Rise i={1} style={{ gap: 8 }}>
        <T v="eyebrow">Tracking</T>
        <SwitchCard label="Essential" on onChange={() => toast('Essential storage keeps you signed in. It cannot be turned off.')} onText="Sign-in, security, your cart and settings. Always on." />
        <SwitchCard label="Analytics" on={analytics} onChange={v => { setAnalytics(v); toast(v ? 'Analytics on' : 'Analytics off'); }} onText="Anonymous usage helps us fix bugs and improve screens." offText="Off. We do not measure how you use the app." />
        <SwitchCard label="Marketing tracking" on={ads} onChange={v => { setAds(v); toast(v ? 'Marketing tracking on' : 'Marketing tracking off'); }} onText="Lets us measure our ads and show you relevant offers." offText="Off. No advertising tracking." />
        <TextLink title="Read the Cookies and tracking policy" onPress={() => nav.push('/legal', 'Cookies')} />
      </Rise>

      <Rise i={2} style={{ gap: 8 }}>
        <T v="eyebrow">Your data</T>
        <ListCard>
          <ListRow first icon="upload" title="Download a copy of my data" sub="Profile, orders, messages, payments" right={sent ? <Status s="Requested" /> : undefined} onPress={() => request('Download')} />
          <ListRow icon="edit" title="Fix my details" sub="Ask us to correct something you cannot edit" onPress={() => request('Correction')} />
          <ListRow icon="mail" title="Marketing messages" sub="Turn off in Notification settings" onPress={() => nav.push('/notifications', 'default')} />
          <ListRow icon="doc" title="Privacy policy" sub="What we collect and why" onPress={() => nav.push('/legal', 'Privacy')} />
        </ListCard>
      </Rise>

      <Rise i={3} style={{ gap: 8 }}>
        <T v="eyebrow">Close your account</T>
        <ListCard>
          <ListRow first danger icon="close" title="Delete my account" sub="Switched off at once · 30 days to cancel" onPress={() => nav.push('/delete-account', 'warning')} />
        </ListCard>
        <T v="xs" muted>Privacy questions and deletion requests can also go to info@chatplianceconsultancy.com.</T>
      </Rise>
    </Screen>
  );
}
