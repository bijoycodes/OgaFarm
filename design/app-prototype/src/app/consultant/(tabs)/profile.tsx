/* Consultant · Public profile as farmers see it in the directory, with edit and availability. Credentials are
   never shown, only the Verified badge (BR-JOB-06). States: live, preview, away. */
import { useNav, useProto, useScreenState } from '@/proto/Proto';
import { haptic } from '@/proto/haptics';
import { ConsultantProfileBody } from '@/components/consultant';
import { CONSULTANTS } from '@/data/v5';
import { Alert, Button, Rise, SwitchCard } from '@/ui/kit';
import { Screen, TabHeader } from '@/ui/screen';

export default function ConsultantProfile() {
  const [state, setState] = useScreenState('/consultant/profile', 'My public profile', ['live', 'preview', 'away']);
  const nav = useNav();
  const { toast } = useProto();
  const preview = state === 'preview';
  return (
    <Screen tabs header={<TabHeader role="consultant" title="My public profile" subtitle={preview ? 'Preview: not in the directory until you are verified' : 'This is how farmers see you'} />}>
      {preview && <Rise><Alert tone="warn" icon="clock">Pending verification. Farmers cannot find or message you yet.</Alert></Rise>}
      {!preview && <SwitchCard label="Taking new farmers" on={state === 'live'} onChange={v => { haptic.select(); setState(v ? 'live' : 'away'); }} onText="Farmers can message you" offText="Away: shown as not taking new farmers" />}
      <ConsultantProfileBody x={CONSULTANTS[0]} verified={!preview} />
      <Button title="Edit profile" icon="edit" variant="secondary" onPress={() => { toast('Profile editor opens'); nav.push('/consultant/apply', 'default'); }} />
    </Screen>
  );
}
