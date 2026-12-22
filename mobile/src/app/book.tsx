import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Switch, View } from 'react-native';
import { DateTimePicker } from '@/components/DateTimePicker';
import { Button, Card, Empty, H2, Icon, Muted, Screen, T, s } from '@/components/ui';
import { findSalon, getService, stylistsFor } from '@/lib/catalog';
import { portraits } from '@/lib/images';
import { lkr, subtotalOf } from '@/lib/pricing';
import { formatMinutes, nextDays, slotsFor, totalMinutes } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { c } from '@/lib/theme';

export default function Book() {
  const params = useLocalSearchParams<{ salon?: string; services?: string; promo?: string }>();
  const { data, setDraft } = useStore();
  const salon = findSalon(params.salon);
  const [picked, setPicked] = useState<string[]>(() => (params.services ?? '').split(',').filter((id) => salon?.serviceIds.includes(id)));
  const [stylistId, setStylist] = useState('any');
  const [date, setDate] = useState(() => {
    const days = nextDays(14);
    return days.find((d) => slotsFor({ salonId: params.salon ?? '', stylistId: 'any', date: d, serviceIds: [], bookings: [] }).some((x) => x.available)) ?? days[0];
  });
  const [wantedTime, setTime] = useState<string | null>(null);
  const [parking, setParking] = useState(false);

  if (!salon) return <Screen back title="Book"><Empty icon="storefront-outline" title="Choose a salon first" body="Pick a salon to see its services and times." action="See salons" onPress={() => router.navigate('/salons')} /></Screen>;

  const able = stylistsFor(salon, picked);
  const stylist = able.some((p) => p.id === stylistId) ? stylistId : 'any';
  const slots = slotsFor({ salonId: salon.id, stylistId: stylist, date, serviceIds: picked, bookings: data.bookings });
  // A change of service, stylist or day can make the chosen time unavailable.
  const time = slots.some((x) => x.available && x.time === wantedTime) ? wantedTime : null;
  const hasMain = picked.some((id) => !getService(id).addOn);
  const toggle = (id: string) => setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  const hint = !picked.length ? 'Choose a service' : !hasMain ? 'Add a main service' : !time ? 'Choose a time' : formatMinutes(totalMinutes(picked));

  function next() {
    if (!salon || !time) return;
    setDraft({ salonId: salon.id, serviceIds: picked, stylistId: stylist, date, time, parking });
    router.push('/pay');
  }

  return (
    <Screen back title={salon.name} footer={<><View><Muted size={12}>{hint}</Muted><T w="bold" size={18}>{lkr(subtotalOf(picked))}</T></View><Button label="Continue" disabled={!hasMain || !time} onPress={next} /></>}>
      <H2>1. Choose services</H2>
      <View style={{ gap: 10 }}>
        {salon.serviceIds.map(getService).map((x) => {
          const on = picked.includes(x.id);
          return (
            <Pressable key={x.id} accessibilityRole="checkbox" accessibilityLabel={x.name} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => toggle(x.id)} style={[s.card, s.row, { padding: 14, borderWidth: 1.5, borderColor: on ? c.primary : c.line }]}>
              <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: on ? c.primary : c.control, backgroundColor: on ? c.primary : c.white, alignItems: 'center', justifyContent: 'center' }}>{on && <Icon name="checkmark" size={15} color={c.white} />}</View>
              <View style={{ flex: 1 }}><T w="semi">{x.addOn ? `Add-on: ${x.name.toLowerCase()}` : x.name}</T><Muted size={12}>{formatMinutes(x.minutes)}</Muted></View>
              <T w="semi" size={13}>{lkr(x.price)}</T>
            </Pressable>
          );
        })}
      </View>
      <H2>2. Choose your stylist</H2>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, padding: 4 }}>
        {[{ id: 'any', name: 'Any', role: 'First free' }, ...able].map((p) => {
          const on = p.id === stylist;
          return (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.name}, ${p.role}`} accessibilityState={{ selected: on }} onPress={() => setStylist(p.id)} style={{ width: 80, alignItems: 'center', gap: 3 }}>
              <View style={{ borderWidth: 2.5, borderColor: on ? c.accent : 'transparent', borderRadius: 36, padding: 2 }}>
                {portraits[p.id] ? <Image source={portraits[p.id]} style={{ width: 58, height: 58, borderRadius: 29 }} /> : <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}><Icon name="star" color={c.accentLight} /></View>}
              </View>
              <T w="semi" size={12}>{p.name}</T><Muted size={10}>{p.role}</Muted>
            </Pressable>
          );
        })}
      </ScrollView>
      {picked.length > 1 && !able.length && <Muted>No single stylist does all of these, so the salon will assign its team.</Muted>}
      <H2>3. Date & time</H2>
      <DateTimePicker date={date} time={time} slots={slots} onDate={setDate} onTime={setTime} />
      <Card style={[s.between, { padding: 16 }]}>
        <View style={{ flex: 1 }}><T w="semi">Reserve parking</T><Muted size={12}>Free with your booking</Muted></View>
        <Switch accessibilityLabel="Reserve parking" value={parking} onValueChange={setParking} trackColor={{ true: c.primary, false: c.control }} thumbColor={c.white} />
      </Card>
    </Screen>
  );
}
