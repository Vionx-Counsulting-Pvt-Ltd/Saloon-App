import { Redirect, router } from 'expo-router';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, T, s } from '@/components/ui';
import { hero } from '@/lib/images';
import { useStore } from '@/lib/store';
import { c, isPink } from '@/lib/theme';

export default function Welcome() {
  const { session, continueAsGuest } = useStore();
  const inset = useSafeAreaInsets();
  if (!isPink || session) return <Redirect href={session ? '/home' : '/login'} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <View style={[s.column, { flex: 1, justifyContent: 'flex-end' }]}>
        <Image source={hero} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '76%' }} />
        <View style={{ paddingHorizontal: 24, paddingBottom: Math.max(inset.bottom, 16) + 12, gap: 14 }}>
          <View>
            <T w="serif" size={36} color={c.white}>Look your best,</T>
            <T w="serif" size={36} color={c.white}>Feel <T w="serif" size={36} color={c.mid}>Confident</T></T>
          </View>
          <T size={16} color="#E9E2E1" style={{ lineHeight: 23 }}>Hair, skin and nails at salons near you</T>
          <Pressable accessibilityRole="button" accessibilityLabel="Book appointment" onPress={() => router.push('/login')} style={({ pressed }) => ({ height: 62, borderRadius: 31, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginTop: 10, opacity: pressed ? 0.85 : 1 })}>
            <T w="medium" size={17} color={c.white}>Book appointment</T>
            <View style={{ position: 'absolute', right: 8, width: 46, height: 46, borderRadius: 23, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-forward" size={22} /></View>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Explore services" onPress={async () => { await continueAsGuest(); router.replace('/salons'); }} style={{ alignItems: 'center', minHeight: 48, justifyContent: 'center' }}>
            <T size={15} color={c.white}>Explore services</T><Icon name="chevron-down" size={18} color={c.white} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
