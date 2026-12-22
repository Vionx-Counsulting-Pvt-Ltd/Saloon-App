import { router, useLocalSearchParams } from 'expo-router';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Empty, H2, Heart, IconButton, Muted, Row, Screen, T, TierPill, goBack, s } from '@/components/ui';
import { findSalon, getService, stylists } from '@/lib/catalog';
import { cover, portraits, salonImages } from '@/lib/images';
import { lkr } from '@/lib/pricing';
import { formatMinutes, isOpen } from '@/lib/schedule';
import { c } from '@/lib/theme';

export default function SalonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const inset = useSafeAreaInsets();
  const salon = findSalon(id);
  if (!salon) return <Screen back title="Salon"><Empty icon="alert-circle-outline" title="Salon not found" body="It may no longer be listed." action="See all salons" onPress={() => router.navigate('/salons')} /></Screen>;
  const list = salon.serviceIds.map(getService);
  const book = (service?: string) => router.push({ pathname: '/book', params: { salon: salon.id, ...(service ? { services: service } : {}) } });
  return (
    <Screen
      hero={
        <View>
          <Image source={salon.id === 'a' ? cover : salonImages[salon.id]} style={{ width: '100%', height: 250 }} />
          <View style={[s.between, { position: 'absolute', left: 20, right: 20, top: inset.top + 16 }]}><IconButton icon="chevron-back" label="Back" onPress={goBack} /><Heart salonId={salon.id} /></View>
        </View>
      }
      footer={<><View><Muted size={12}>Services from</Muted><T w="bold" size={18}>{lkr(Math.min(...list.filter((x) => !x.addOn).map((x) => x.price)))}</T></View><Button label="Book appointment" onPress={() => book()} /></>}>
      <View style={{ gap: 6 }}>
        <View style={s.row}><T w="serif" size={26} style={{ flexShrink: 1 }}>{salon.name}</T><TierPill tier={salon.tier} /></View>
        <Muted>★ {salon.rating} ({salon.reviewCount} reviews) · {salon.area} · {salon.km} km</Muted>
        <T w="semi" size={13} color={isOpen() ? c.accentText : c.red}>{isOpen() ? 'Open until 8:00 PM' : 'Closed now · opens 9:00 AM'}</T>
      </View>
      <Muted size={14} style={{ lineHeight: 21 }}>{salon.about}</Muted>
      <H2>Services</H2>
      <Card>{list.map((x, i) => <Row key={x.id} title={x.name} sub={`${formatMinutes(x.minutes)}${x.addOn ? ' · add-on' : ''}`} value={lkr(x.price)} onPress={x.addOn ? undefined : () => book(x.id)} last={i === list.length - 1} />)}</Card>
      <H2>Stylists</H2>
      <View style={{ flexDirection: 'row', gap: 20 }}>
        {stylists.filter((p) => salon.stylistIds.includes(p.id)).map((p) => (
          <View key={p.id} style={{ alignItems: 'center', gap: 4, width: 92 }}><Image source={portraits[p.id]} style={{ width: 68, height: 68, borderRadius: 34 }} /><T w="semi" size={13}>{p.name}</T><Muted size={11} style={{ textAlign: 'center' }}>{p.role}</Muted></View>
        ))}
      </View>
    </Screen>
  );
}
