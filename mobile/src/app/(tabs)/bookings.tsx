import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Button, Card, Chip, DarkCard, Empty, Icon, Muted, Pill, Screen, SignInPrompt, Stars, T, s } from '@/components/ui';
import { findSalon, getSalon, getService, stylistName } from '@/lib/catalog';
import { REVIEW_POINTS } from '@/lib/loyalty';
import { lkr } from '@/lib/pricing';
import { bookingStart, canChange, dayParts, formatDay, formatTime, isPast } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import type { Booking } from '@/lib/types';
import { c, isPink } from '@/lib/theme';

const TITLE = isPink ? 'My appointments' : 'My bookings';

const names = (b: Booking) => b.serviceIds.map((id) => getService(id).name).join(' + ');

export default function Bookings() {
  const { data, signedIn } = useStore();
  const [tab, setTab] = useState<'up' | 'past'>('up');
  // A new booking brings the Upcoming list back, even if Past was open last.
  const [count, setCount] = useState(data.bookings.length);
  if (count !== data.bookings.length) {
    setCount(data.bookings.length);
    setTab('up');
  }
  if (!signedIn) return <Screen tab title={TITLE}><SignInPrompt body="Your upcoming and past visits appear here once you log in." /></Screen>;

  const known = data.bookings.filter((b) => findSalon(b.salonId));
  const upcoming = known.filter((b) => !b.cancelled && !isPast(b)).sort((a, b) => bookingStart(a) - bookingStart(b));
  const past = known.filter((b) => b.cancelled || isPast(b)).sort((a, b) => bookingStart(b) - bookingStart(a));
  return (
    <Screen tab title={TITLE}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={`Upcoming (${upcoming.length})`} on={tab === 'up'} onPress={() => setTab('up')} />
        <Chip label={`Past (${past.length})`} on={tab === 'past'} onPress={() => setTab('past')} />
      </View>
      {tab === 'up' && upcoming.map((b) => <Upcoming key={b.id} b={b} />)}
      {tab === 'up' && !upcoming.length && <Empty icon="calendar-outline" title="No upcoming visits" body="Book a salon and it will show here." action="Find a salon" onPress={() => router.navigate('/salons')} />}
      {tab === 'past' && past.map((b) => <Past key={b.id} b={b} />)}
      {tab === 'past' && !past.length && <Empty icon="time-outline" title="No past visits yet" body="Completed and cancelled visits are kept here." />}
    </Screen>
  );
}

const Fact = ({ label, value }: { label: string; value: string }) => (
  <View style={{ width: '47%', gap: 2 }}><T size={11} color={c.onDark}>{label}</T><T w="semi" size={13} color={c.white}>{value}</T></View>
);

function Upcoming({ b }: { b: Booking }) {
  const { cancelBooking } = useStore();
  const [asking, setAsking] = useState(false);
  const open = canChange(b);
  return (
    <DarkCard style={{ gap: 14 }}>
      <View style={s.row}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name="checkmark" size={22} color={c.dark} /></View>
        <View style={{ flex: 1 }}><T w="semi" size={16} color={c.white}>{getSalon(b.salonId).name}</T><T size={12} color={c.onDark}>Confirmed · Ref {b.ref}</T></View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Fact label="When" value={`${formatDay(b.date)} · ${formatTime(b.time)}`} />
        <Fact label="Stylist" value={stylistName(b.stylistId)} />
        <Fact label="Services" value={names(b)} />
        <Fact label="Parking" value={b.parking ? 'Spot reserved' : 'Not needed'} />
        <Fact label={b.payment === 'salon' ? 'Pay at salon' : 'Total'} value={lkr(b.total)} />
      </View>
      {!open && <T size={12} color={c.onDark}>Changes close 3 hours before your visit. Please call the salon.</T>}
      {open && !asking && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button small kind="accent" label="Reschedule" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/reschedule/[id]', params: { id: b.id } })} />
          <Button small kind="outline" label="Cancel" style={{ flex: 1 }} onPress={() => setAsking(true)} />
        </View>
      )}
      {open && asking && (
        <View style={{ gap: 10 }}>
          <T w="semi" size={13} color={c.white}>Cancel this visit?{b.pointsUsed ? ` Your ${b.pointsUsed} points will be returned.` : ''}</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button small kind="outline" label="Keep it" style={{ flex: 1 }} onPress={() => setAsking(false)} />
            <Button small kind="danger" label="Yes, cancel" style={{ flex: 1 }} onPress={() => cancelBooking(b)} />
          </View>
        </View>
      )}
    </DarkCard>
  );
}

function Past({ b }: { b: Booking }) {
  const { reviewBooking } = useStore();
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const d = dayParts(b.date);
  return (
    <Card style={{ padding: 16, gap: 12 }}>
      <View style={s.row}>
        <View style={{ width: 50, paddingVertical: 8, borderRadius: 14, backgroundColor: c.tint, alignItems: 'center' }}><T w="bold" size={11} color={c.accentText}>{d.month.toUpperCase()}</T><T w="bold" size={18}>{d.day}</T></View>
        <View style={{ flex: 1, gap: 2 }}><T w="semi">{names(b)}</T><Muted size={12}>{getSalon(b.salonId).name} · {lkr(b.total)}</Muted></View>
        <Pill label={b.cancelled ? 'Cancelled' : 'Completed'} tone={b.cancelled ? 'bad' : 'ok'} />
      </View>
      {b.review && <View style={{ gap: 4 }}><Stars n={b.review.stars} />{!!b.review.text && <Muted>{b.review.text}</Muted>}</View>}
      {!b.cancelled && !b.review && (
        <View style={{ gap: 8 }}>
          <T w="medium" size={13}>How was it? Earn {REVIEW_POINTS} points</T>
          <View style={{ flexDirection: 'row' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n} ${n === 1 ? 'star' : 'stars'}`} onPress={() => setStars(n)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={n <= stars ? 'star' : 'star-outline'} size={26} color={c.accentText} />
              </Pressable>
            ))}
          </View>
          {stars > 0 && (
            <>
              <View style={s.input}><TextInput accessibilityLabel="Your review" placeholder="Add a comment (optional)" placeholderTextColor={c.muted} value={text} onChangeText={setText} maxLength={300} style={s.inputText} /></View>
              <Button small label="Post review" onPress={() => reviewBooking(b.id, stars, text)} />
            </>
          )}
        </View>
      )}
      <Button small kind="outline" label="Book again" onPress={() => router.push({ pathname: '/book', params: { salon: b.salonId, services: b.serviceIds.join(',') } })} />
    </Card>
  );
}
