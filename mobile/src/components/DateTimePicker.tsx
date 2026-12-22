import { Pressable, ScrollView, View } from 'react-native';
import { dayParts, formatTime, nextDays, type Slot } from '@/lib/schedule';
import { c } from '@/lib/theme';
import { Muted, T } from './ui';

export function DateTimePicker({ date, time, slots, onDate, onTime }: { date: string; time: string | null; slots: Slot[]; onDate: (d: string) => void; onTime: (t: string) => void }) {
  const free = slots.some((x) => x.available);
  return (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {nextDays(14).map((d) => {
          const p = dayParts(d);
          const on = d === date;
          return (
            <Pressable key={d} accessibilityRole="button" accessibilityLabel={`${p.dow} ${p.day} ${p.month}`} accessibilityState={{ selected: on }} onPress={() => onDate(d)} style={{ width: 54, height: 68, borderRadius: 16, borderWidth: 1, borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primary : c.white, alignItems: 'center', justifyContent: 'center' }}>
              <T size={11} color={on ? c.accentLight : c.muted}>{p.dow}</T><T w="bold" size={18} color={on ? c.white : c.primary}>{p.day}</T><T size={10} color={on ? c.onDark : c.muted}>{p.month}</T>
            </Pressable>
          );
        })}
      </ScrollView>
      {!free && <Muted>No free times on this day. Please pick another day.</Muted>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {slots.filter((x) => x.available).map((x) => {
          const on = x.time === time;
          return (
            <Pressable key={x.time} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onTime(x.time)} style={{ width: '23%', flexGrow: 1, maxWidth: '24%', height: 44, borderRadius: 14, borderWidth: 1, borderColor: on ? c.pick : c.line, backgroundColor: on ? c.pick : c.white, alignItems: 'center', justifyContent: 'center' }}>
              <T w={on ? 'bold' : 'medium'} size={12} color={on ? c.onPick : c.ink}>{formatTime(x.time)}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
