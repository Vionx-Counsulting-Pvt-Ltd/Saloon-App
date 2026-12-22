import { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, Field, Muted, Screen, SignInPrompt, T, goBack } from '@/components/ui';
import { validMobile } from '@/lib/auth';
import { useStore } from '@/lib/store';

const HAIR = ['Straight', 'Wavy', 'Curly', 'Coily'];

export default function EditProfile() {
  const { data, signedIn, updateProfile } = useStore();
  const [p, setP] = useState(data.profile);
  const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
  if (!signedIn) return <Screen back title="Edit profile"><SignInPrompt body="Log in to edit your details." /></Screen>;
  function save() {
    const e = { name: p.name.trim() ? undefined : 'Enter your name.', mobile: validMobile(p.mobile) ? undefined : 'Enter a Sri Lankan number, like 077 123 4567.' };
    setErrors(e);
    if (e.name || e.mobile) return;
    updateProfile({ ...p, name: p.name.trim(), mobile: p.mobile.trim(), notes: p.notes.trim() });
    goBack();
  }
  return (
    <Screen back title="Edit profile" footer={<><Button kind="outline" label="Cancel" onPress={goBack} /><Button label="Save changes" onPress={save} /></>}>
      <Field label="Full name" value={p.name} error={errors.name} autoComplete="name" onChangeText={(name) => setP({ ...p, name })} />
      <Field label="Mobile number" value={p.mobile} error={errors.mobile} keyboardType="phone-pad" autoComplete="tel" onChangeText={(mobile) => setP({ ...p, mobile })} />
      <View style={{ gap: 4 }}><T w="semi" size={13}>Email</T><Muted size={15}>{p.email}</Muted><Muted size={12}>You log in with this email, so it can’t be changed here.</Muted></View>
      <View style={{ gap: 8 }}><T w="semi" size={13}>Hair type</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{HAIR.map((h) => <Chip key={h} label={h} on={p.hairType === h} onPress={() => setP({ ...p, hairType: p.hairType === h ? '' : h })} />)}</View></View>
      <Field label="Skin & allergy notes" value={p.notes} multiline maxLength={300} placeholder="Anything your stylist should know" onChangeText={(notes) => setP({ ...p, notes })} />
    </Screen>
  );
}
