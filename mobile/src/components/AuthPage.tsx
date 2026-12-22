import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, f } from '@/lib/theme';
import { Icon, Screen, T } from './ui';

export function AuthPage({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <Screen
      hero={
        <LinearGradient colors={[c.mid, c.dark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: inset.top + 36, paddingBottom: 32, paddingHorizontal: 24, gap: 10, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <Icon name="cut" size={26} color={c.dark} />
          </View>
          <Text accessibilityRole="header" style={{ fontFamily: f.serif, fontSize: 30, color: c.white }}>{title}</Text>
          <T color={c.onDark}>{sub}</T>
        </LinearGradient>
      }>
      {children}
    </Screen>
  );
}
