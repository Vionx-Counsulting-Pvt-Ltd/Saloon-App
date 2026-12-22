import { router } from 'expo-router';
import { Image, Pressable, View } from 'react-native';
import { Button, Card, H2, Muted, Row, Screen, SignInPrompt, T, s } from '@/components/ui';
import { LoyaltyCard } from '@/components/LoyaltyCard';
import { DEMO } from '@/lib/auth';
import { portraits } from '@/lib/images';
import { isPast } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { c } from '@/lib/theme';

export default function Profile() {
  const { data, signedIn, logOut } = useStore();
  if (!signedIn) return <Screen tab title="Profile"><SignInPrompt body="Log in to see your details, points and saved salons." /></Screen>;
  const p = data.profile;
  const stats = [
    { label: 'Visits', n: data.bookings.filter((b) => !b.cancelled && isPast(b)).length, go: () => router.navigate('/bookings') },
    { label: 'Reviews', n: data.bookings.filter((b) => b.review).length, go: () => router.navigate('/bookings') },
    { label: 'Favourites', n: data.favourites.length, go: () => router.push('/favourites') },
  ];
  return (
    <Screen tab title="Profile">
      <Card style={[s.row, { padding: 16 }]}>
        {p.email === DEMO.email ? <Image source={portraits.nimali} style={{ width: 64, height: 64, borderRadius: 32 }} /> : (
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.slot, alignItems: 'center', justifyContent: 'center' }}><T w="bold" size={24}>{(p.name || p.email).charAt(0).toUpperCase()}</T></View>
        )}
        <View style={{ flex: 1, gap: 2 }}><T w="bold" size={17}>{p.name}</T><Muted size={12}>{p.mobile}</Muted><Muted size={12}>{p.email}</Muted></View>
        <Button small kind="outline" label="Edit" onPress={() => router.push('/edit-profile')} />
      </Card>
      <LoyaltyCard onPress={() => router.push('/rewards')} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {stats.map((x) => (
          <Pressable key={x.label} accessibilityRole="button" onPress={x.go} style={{ flex: 1, backgroundColor: c.tint, borderRadius: 16, paddingVertical: 12, alignItems: 'center' }}><T w="bold" size={20}>{x.n}</T><Muted size={12}>{x.label}</Muted></Pressable>
        ))}
      </View>
      <H2>My preferences</H2>
      <Card>
        <Row title="Hair type" value={p.hairType || 'Not set'} href="/edit-profile" />
        <Row title="Skin & allergy notes" sub={p.notes || 'Not set'} href="/edit-profile" last />
      </Card>
      <H2>Account</H2>
      <Card>
        <Row title="Favourite salons" href="/favourites" />
        <Row title="Offers" href="/offers" />
        <Row title="Notifications" href="/notifications" last />
      </Card>
      <Button kind="danger" label="Log out" onPress={async () => { await logOut(); router.replace('/login'); }} />
    </Screen>
  );
}
