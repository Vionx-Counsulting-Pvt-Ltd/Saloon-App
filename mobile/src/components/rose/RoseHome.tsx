import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Button, Card, Icon, IconButton, Muted, Row, Screen, T, TextLink, TierPill, s, type IconName } from '@/components/ui';
import { getSalon, getService, salons, stylistName } from '@/lib/catalog';
import { offerArt, salonImages, serviceImages } from '@/lib/images';
import { lkr } from '@/lib/pricing';
import { bookingStart, formatDay, formatMinutes, formatTime, isPast } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { c } from '@/lib/theme';

const popular: { id: string; icon: IconName }[] = [
  { id: 'cut', icon: 'cut' },
  { id: 'colour', icon: 'brush' },
  { id: 'hairspa', icon: 'flower' },
  { id: 'facial', icon: 'sparkles' },
  { id: 'manicure', icon: 'hand-left' },
];
const menu: { title: string; href: Href }[] = [
  { title: 'Offers & deals', href: '/offers' },
  { title: 'Rewards', href: '/rewards' },
  { title: 'Favourites', href: '/favourites' },
  { title: 'My appointments', href: '/bookings' },
];
const Heading = ({ title, onPress }: { title: string; onPress?: () => void }) => (
  <View style={[s.between, { marginTop: 6 }]}><T w="medium" size={18}>{title}</T>{onPress && <TextLink label="See all" onPress={onPress} />}</View>
);
const explore = (view: 'services' | 'salons') => router.navigate({ pathname: '/salons', params: { view } });
const openService = (id: string) => router.push({ pathname: '/service/[id]', params: { id } });

export function RoseHome() {
  const { data, signedIn } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const first = data.profile.name.split(' ')[0];
  const next = data.bookings.filter((b) => !b.cancelled && !isPast(b)).sort((a, b) => bookingStart(a) - bookingStart(b))[0];
  return (
    <Screen tab>
      <View style={s.between}>
        <Pressable accessibilityRole="button" accessibilityLabel="Menu" accessibilityState={{ expanded: menuOpen }} onPress={() => setMenuOpen(!menuOpen)} style={{ width: 44, height: 44, justifyContent: 'center', gap: 5 }}>
          {menuOpen ? <Icon name="close" size={28} color={c.ink} /> : [26, 20, 14].map((w) => <View key={w} style={{ width: w, height: 3, borderRadius: 2, backgroundColor: c.ink }} />)}
        </Pressable>
        <IconButton icon="notifications-outline" label="Notifications" dot={data.notices.some((n) => !n.read)} onPress={() => router.push('/notifications')} />
      </View>
      {menuOpen && <Card>{menu.map((m, i) => <Row key={m.title} title={m.title} last={i === menu.length - 1} onPress={() => { setMenuOpen(false); router.navigate(m.href); }} />)}</Card>}
      <View style={{ gap: 2 }}>
        <T w="serif" size={27}>{first ? `Hi, ${first}` : 'Hi there'}</T>
        <Muted size={15}>{signedIn ? 'Welcome back!' : 'Find your next look'}</Muted>
      </View>
      <Pressable accessibilityRole="search" onPress={() => explore('services')} style={[s.input, { height: 54, borderColor: c.line, paddingLeft: 16, paddingRight: 5 }]}>
        <Muted size={15} style={{ flex: 1 }}>Search services…</Muted>
        <View style={{ width: 44, height: 44, borderRadius: 11, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}><Icon name="search" color={c.white} /></View>
      </Pressable>

      <Heading title="Popular services" onPress={() => explore('services')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginVertical: -6 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 22 }}>
        {popular.map(({ id, icon }) => {
          const x = getService(id);
          return (
            <Card key={id} style={{ width: 164, padding: 12, gap: 5 }}>
              <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} /></View>
              <T w="medium" size={14} lines={1} style={{ marginTop: 3 }}>{x.name}</T>
              <Muted size={12}>{formatMinutes(x.minutes)}</Muted>
              <T size={15} w="medium" color={c.accentText}>{lkr(x.price)}</T>
              <Pressable accessibilityRole="button" accessibilityLabel={`Book ${x.name}`} onPress={() => openService(id)} style={{ height: 36, borderRadius: 18, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginTop: 4 }}><T w="medium" size={13} color={c.white}>Book now</T></Pressable>
            </Card>
          );
        })}
      </ScrollView>

      <Heading title="Special offers" onPress={() => router.push('/offers')} />
      <LinearGradient colors={[c.primary, c.mid]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 172, borderRadius: 22, overflow: 'hidden' }}>
        <Image source={offerArt} style={{ position: 'absolute', right: -14, bottom: -14, width: 182, height: 182 }} />
        <View style={{ padding: 18, gap: 3, alignItems: 'flex-start' }}>
          <T w="serif" size={27} color={c.white}>15% off</T>
          <T w="medium" size={16} color={c.white}>On hair colour</T>
          <T size={12} color={c.white}>Weekdays before 12 · COLOUR15</T>
          <Button small kind="accent" label="Book now" onPress={() => openService('colour')} style={{ marginTop: 8 }} />
        </View>
      </LinearGradient>

      <Heading title="Upcoming appointment" onPress={next ? () => router.navigate('/bookings') : undefined} />
      {next ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Your next appointment" onPress={() => router.navigate('/bookings')}>
          <Card style={[s.row, { padding: 12 }]}>
            <Image source={serviceImages[next.serviceIds[0]]} style={{ width: 54, height: 54, borderRadius: 13 }} />
            <View style={{ flex: 1, gap: 3 }}><T w="medium" size={15} lines={1}>{getService(next.serviceIds[0]).name}</T><Muted size={12}>{getSalon(next.salonId).name} · {stylistName(next.stylistId)}</Muted></View>
            <View style={{ alignItems: 'flex-end', gap: 3 }}><Muted size={12}>{formatDay(next.date)}</Muted><T w="medium" size={14} color={c.accentText}>{formatTime(next.time)}</T></View>
          </Card>
        </Pressable>
      ) : (
        <Card style={[s.between, { padding: 14 }]}><Muted style={{ flex: 1 }}>Nothing booked yet.</Muted><Button small label="Book a visit" onPress={() => explore('services')} /></Card>
      )}

      <Heading title="Top rated salons" onPress={() => explore('salons')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginVertical: -6 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 22 }}>
        {[...salons].sort((a, b) => b.rating - a.rating).map((x) => (
          <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={x.name} onPress={() => router.push({ pathname: '/salon/[id]', params: { id: x.id } })}>
            <Card style={{ width: 172, overflow: 'hidden' }}>
              <Image source={salonImages[x.id]} style={{ width: '100%', height: 116 }} />
              <View style={{ position: 'absolute', top: 8, left: 8 }}><TierPill tier={x.tier} /></View>
              <View style={{ padding: 12, gap: 3 }}><T w="medium" lines={1}>{x.name}</T><Muted size={12}>★ {x.rating} · {x.area}</Muted></View>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}
