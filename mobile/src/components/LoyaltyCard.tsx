import { Pressable, View } from 'react-native';
import { loyalty } from '@/lib/loyalty';
import { useStore } from '@/lib/store';
import { c } from '@/lib/theme';
import { DarkCard, T, s } from './ui';

export function LoyaltyCard({ onPress }: { onPress?: () => void }) {
  const { data } = useStore();
  const l = loyalty(data);
  const span = l.next ? (l.earned - l.tier.from) / (l.next.from - l.tier.from) : 1;
  return (
    <DarkCard>
      <View style={s.between}>
        <T w="bold" size={11} color={c.accentLight} style={{ letterSpacing: 1.5 }}>{l.tier.name.toUpperCase()} MEMBER</T>
        {onPress && <Pressable accessibilityRole="link" onPress={onPress} hitSlop={14}><T w="semi" size={12} color={c.white}>View rewards</T></Pressable>}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}><T w="bold" size={30} color={c.white}>{l.balance.toLocaleString('en-US')}</T><T color={c.onDark}>points to spend</T></View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.2)' }}><View style={{ height: 6, borderRadius: 3, width: `${Math.round(span * 100)}%`, backgroundColor: c.accent }} /></View>
      <T size={12} color={c.onDark}>{l.next ? `Earn ${(l.next.from - l.earned).toLocaleString('en-US')} more to reach ${l.next.name}` : 'You’ve reached the top tier'}</T>
    </DarkCard>
  );
}
