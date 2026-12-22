import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';
import { Button, Card, ErrorText, H2, Muted, Row, Screen, SignInPrompt, T, s } from '@/components/ui';
import { getSalon, getService, stylistName } from '@/lib/catalog';
import { loyalty } from '@/lib/loyalty';
import { POINTS_BLOCK, applyPromo, lkr, priceCart } from '@/lib/pricing';
import { formatDay, formatTime, slotsFor } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import type { Booking } from '@/lib/types';
import { c } from '@/lib/theme';

const METHODS: { id: Booking['payment']; name: string; sub: string }[] = [
  { id: 'salon', name: 'Pay at salon', sub: 'Cash or card at the desk' },
  { id: 'card', name: 'Card', sub: 'Demo · no card details are taken' },
  { id: 'lankaqr', name: 'LankaQR', sub: 'Demo · no payment is taken' },
];

export default function Pay() {
  const { draft, data, signedIn, addBooking } = useStore();
  const [code, setCode] = useState('');
  const [promoCode, setPromo] = useState<string>();
  const [error, setError] = useState<string>();
  const [usePoints, setUsePoints] = useState(false);
  const [payment, setPayment] = useState<Booking['payment']>('salon');

  if (!draft?.time) return <Redirect href="/salons" />;
  if (!signedIn) return <Screen back title="Review & pay"><SignInPrompt body="Your choices are saved. Log in or sign up to confirm this booking." /></Screen>;

  const time = draft.time;
  const balance = loyalty(data).balance;
  const price = priceCart(draft, { promoCode, usePoints, balance, pastBookings: data.bookings });

  function apply() {
    const result = applyPromo(code, draft!, data.bookings);
    if ('error' in result) { setError(result.error); setPromo(undefined); }
    else { setError(undefined); setPromo(code.trim().toUpperCase()); }
  }
  function confirm() {
    const d = draft!;
    const still = slotsFor({ ...d, bookings: data.bookings }).some((x) => x.time === time && x.available);
    if (!still) { setError('That time is no longer free. Go back and pick another.'); return; }
    router.dismissTo('/bookings');
    addBooking({ salonId: d.salonId, serviceIds: d.serviceIds, stylistId: d.stylistId, date: d.date, time, parking: d.parking, payment, promoCode, pointsUsed: price.pointsUsed, total: price.total });
  }

  return (
    <Screen back title="Review & pay" footer={<><View><Muted size={12}>Total</Muted><T w="bold" size={18}>{lkr(price.total)}</T></View><Button label="Confirm booking" onPress={confirm} /></>}>
      <Card>
        <Row title={getSalon(draft.salonId).name} sub={`${formatDay(draft.date)} · ${formatTime(time)} · ${stylistName(draft.stylistId)}`} />
        {draft.serviceIds.map((id) => <Row key={id} title={getService(id).name} value={lkr(getService(id).price)} />)}
        <Row title="Parking" value={draft.parking ? 'Reserved · free' : 'Not needed'} last />
      </Card>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={[s.input, { flex: 1 }]}><TextInput accessibilityLabel="Promo code" placeholder="Promo code" placeholderTextColor={c.muted} autoCapitalize="characters" autoCorrect={false} value={code} onChangeText={setCode} onSubmitEditing={apply} style={s.inputText} /></View>
          <Button small kind="outline" label="Apply" disabled={!code.trim()} onPress={apply} style={{ height: 48 }} />
        </View>
        {error && <ErrorText>{error}</ErrorText>}
        {promoCode && !price.promoError && <T w="medium" size={13} color={c.accentText}>{promoCode} applied · you save {lkr(price.discount)}</T>}
      </View>
      <Card style={[s.between, { padding: 16 }]}>
        <View style={{ flex: 1 }}><T w="semi">Use {POINTS_BLOCK} loyalty points</T><Muted size={12}>{balance >= POINTS_BLOCK ? `Saves ${lkr(POINTS_BLOCK)} · you have ${balance}` : `You have ${balance} points`}</Muted></View>
        <Switch accessibilityLabel="Use loyalty points" value={usePoints && price.canUsePoints} disabled={!price.canUsePoints} onValueChange={setUsePoints} trackColor={{ true: c.primary, false: c.control }} thumbColor={c.white} />
      </Card>
      <H2>Pay with</H2>
      <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
        {METHODS.map((m) => {
          const on = payment === m.id;
          return (
            <Pressable key={m.id} accessibilityRole="radio" accessibilityLabel={m.name} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => setPayment(m.id)} style={[s.card, s.row, { padding: 14, borderWidth: 1.5, borderColor: on ? c.primary : c.line }]}>
              <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 1.5, borderColor: on ? c.primary : c.control }} />
              <View style={{ flex: 1 }}><T w="semi">{m.name}</T><Muted size={12}>{m.sub}</Muted></View>
            </Pressable>
          );
        })}
      </View>
      <Card>
        <Row title="Subtotal" value={lkr(price.subtotal)} />
        {price.discount > 0 && <Row title={`Promo ${promoCode}`} value={`– ${lkr(price.discount)}`} />}
        {price.pointsUsed > 0 && <Row title="Loyalty points" value={`– ${lkr(price.pointsUsed)}`} />}
        <Row title="Total" value={lkr(price.total)} last />
      </Card>
      <Muted size={12}>Free to change or cancel up to 3 hours before your visit.</Muted>
    </Screen>
  );
}
