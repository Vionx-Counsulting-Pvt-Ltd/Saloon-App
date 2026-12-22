import { router } from 'expo-router';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { RoseHome } from '@/components/rose/RoseHome';
import { Button, Card, DarkCard, H2, Icon, IconButton, Muted, Screen, T, TextLink, TierPill, s, type IconName } from '@/components/ui';
import { salons, services, type Category } from '@/lib/catalog';
import { salonImages } from '@/lib/images';
import { lkr } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { c, isPink } from '@/lib/theme';

const quick: { label: string; icon: IconName; go: () => void }[] = [
  { label: 'Salons', icon: 'storefront-outline', go: () => router.navigate('/salons') },
  { label: 'Offers', icon: 'pricetag-outline', go: () => router.push('/offers') },
  { label: 'Rewards', icon: 'gift-outline', go: () => router.push('/rewards') },
  { label: 'Saved', icon: 'heart-outline', go: () => router.push('/favourites') },
];
const categories: Category[] = ['Hair', 'Skin', 'Nails', 'Bridal', 'Barber', 'Spa'];
const cheapest = (cat: Category) => Math.min(...services.filter((x) => x.category === cat && !x.addOn).map((x) => x.price));

function Home() {
  const { data, signedIn } = useStore();
  const first = data.profile.name.split(' ')[0];
  return (
    <Screen tab>
      <View style={s.between}>
        <View style={{ flex: 1 }}>
          <Muted size={12}>{signedIn && first ? `Hello, ${first}` : 'Welcome'}</Muted>
          <T w="semi" size={16}>Find your salon</T>
        </View>
        <IconButton icon="notifications-outline" label="Notifications" dot={data.notices.some((n) => !n.read)} onPress={() => router.push('/notifications')} />
      </View>
      <Pressable accessibilityRole="search" onPress={() => router.navigate('/salons')} style={[s.input, { paddingHorizontal: 14, gap: 10 }]}>
        <Icon name="search" size={18} color={c.muted} /><Muted size={15}>Search salons, services…</Muted>
      </Pressable>
      <DarkCard>
        <T w="bold" size={11} color={c.accentLight} style={{ letterSpacing: 1.5 }}>FEEL BEAUTIFUL</T>
        <T w="serif" size={22} color={c.white}>Trusted salons, upfront prices</T>
        <View style={s.between}>
          <T size={12} color={c.onDark} style={{ flex: 1 }}>See the full price before you book</T>
          <Button small kind="accent" label="Book now" onPress={() => router.navigate('/salons')} />
        </View>
      </DarkCard>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {quick.map((q) => (
          <Pressable key={q.label} accessibilityRole="button" onPress={q.go} style={[s.card, { flex: 1, height: 68, alignItems: 'center', justifyContent: 'center', gap: 5 }]}>
            <Icon name={q.icon} size={22} /><T w="medium" size={12}>{q.label}</T>
          </Pressable>
        ))}
      </View>
      <H2 right={<TextLink label="View all" onPress={() => router.navigate('/salons')} />}>Top rated salons</H2>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginVertical: -8 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28 }}>
        {[...salons].sort((a, b) => b.rating - a.rating).map((x) => (
          <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={x.name} onPress={() => router.push({ pathname: '/salon/[id]', params: { id: x.id } })}>
            <Card style={{ width: 176, overflow: 'hidden' }}>
              <Image source={salonImages[x.id]} style={{ width: '100%', height: 124 }} />
              <View style={{ position: 'absolute', top: 8, left: 8 }}><TierPill tier={x.tier} /></View>
              <View style={{ padding: 12, gap: 3 }}><T w="semi" lines={1}>{x.name}</T><Muted size={12}>★ {x.rating} · {x.area}</Muted></View>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
      <H2>Services</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {categories.map((cat) => (
          <Pressable key={cat} accessibilityRole="button" onPress={() => router.navigate({ pathname: '/salons', params: { category: cat } })} style={{ width: '31%', flexGrow: 1, backgroundColor: c.tint, borderRadius: 16, paddingVertical: 12, alignItems: 'center', gap: 3 }}>
            <T w="semi">{cat}</T><T size={11} color={c.accentText}>from {lkr(cheapest(cat))}</T>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

export default isPink ? RoseHome : Home;
