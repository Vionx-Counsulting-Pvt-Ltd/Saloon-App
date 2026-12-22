import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { DateTimePicker } from '@/components/DateTimePicker';
import { Button, Empty, Muted, Screen, T, goBack } from '@/components/ui';
import { getSalon } from '@/lib/catalog';
import { canChange, formatDay, formatTime, slotsFor } from '@/lib/schedule';
import { useStore } from '@/lib/store';

export default function Reschedule() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, moveBooking } = useStore();
  const b = data.bookings.find((x) => x.id === id);
  const [date, setDate] = useState(b?.date ?? '');
  const [wanted, setTime] = useState<string | null>(null);
  if (!b || !canChange(b)) return <Screen back title="Reschedule"><Empty icon="calendar-outline" title="This visit can’t be moved" body="Changes close 3 hours before the start time." action="My bookings" onPress={() => router.navigate('/bookings')} /></Screen>;
  const slots = slotsFor({ salonId: b.salonId, stylistId: b.stylistId, date, serviceIds: b.serviceIds, bookings: data.bookings, ignoreBookingId: b.id });
  const time = slots.some((x) => x.available && x.time === wanted) ? wanted : null;
  return (
    <Screen back title="Reschedule" footer={<><View style={{ flex: 1 }}><Muted size={12}>New time</Muted><T w="bold" size={15}>{time ? `${formatDay(date)} · ${formatTime(time)}` : 'Choose a time'}</T></View><Button label="Save" disabled={!time} onPress={() => { if (time) { moveBooking(b, date, time); goBack(); } }} /></>}>
      <Muted size={14}>{getSalon(b.salonId).name} · now {formatDay(b.date)} at {formatTime(b.time)}</Muted>
      <DateTimePicker date={date} time={time} slots={slots} onDate={setDate} onTime={setTime} />
    </Screen>
  );
}
