import { Tabs } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, T, type IconName } from '@/components/ui';
import { MAX_WIDTH, c, shade } from '@/lib/theme';

const TABS: Record<string, { label: string; icon: IconName; on: IconName }> = {
  home: { label: 'Home', icon: 'home-outline', on: 'home' },
  salons: { label: 'Book', icon: 'add-circle-outline', on: 'add-circle' },
  bookings: { label: 'Bookings', icon: 'calendar-outline', on: 'calendar' },
  profile: { label: 'Profile', icon: 'person-outline', on: 'person' },
};

export default function TabsLayout() {
  const inset = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, emitter, navigateToTab }) => (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(inset.bottom, 16), paddingHorizontal: 16, alignItems: 'center', pointerEvents: 'box-none' }}>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', height: 64, width: '100%', maxWidth: MAX_WIDTH - 32, borderRadius: 32, backgroundColor: c.white, boxShadow: `0 12px 32px ${shade(0.18)}`, paddingHorizontal: 8 }}>
            {state.routes.map((route, i) => {
              const tab = TABS[route.name];
              const on = state.index === i;
              return (
                <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}
                  onPress={() => {
                    const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!on && !e.defaultPrevented) navigateToTab(route.key);
                  }}>
                  <Icon name={on ? tab.on : tab.icon} size={22} color={on ? c.primary : c.muted} />
                  <T size={11} w={on ? 'bold' : 'medium'} color={on ? c.primary : c.muted}>{tab.label}</T>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="salons" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
