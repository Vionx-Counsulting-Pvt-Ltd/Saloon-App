import Ionicons from '@expo/vector-icons/Ionicons';
import { usePathname } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, f, isPink, lightStatus, shade } from '@/lib/theme';

// iPhone screen size and safe areas, in points.
const W = 393;
const H = 852;
const BEZEL = 12;
const homeBar = isPink ? '#17111F' : c.dark;
const INSETS = { top: 54, bottom: 30, left: 0, right: 0 };

/**
 * On a computer, shows the app inside an iPhone-size screen scaled to fit the window.
 * On a phone it adds nothing. The element tree is the same either way, so resizing keeps the app's state.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const real = useSafeAreaInsets();
  const path = usePathname();
  const framed = width >= 700 && height >= 500; // the CSS in public/index.html uses the same limits
  const scale = Math.min(1, (height - 32) / (H + BEZEL * 2));
  const ink = lightStatus(path) ? c.white : homeBar;
  useDragToScroll(framed);

  return (
    <View style={[styles.fill, framed && styles.page]}>
      <View style={framed ? { width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale } : styles.fill}>
        <View style={framed ? [styles.phone, { transform: [{ scale }] }] : styles.fill}>
          <View testID="phone-screen" style={framed ? styles.screen : styles.fill}>
            <SafeAreaInsetsContext.Provider value={framed ? INSETS : real}>{children}</SafeAreaInsetsContext.Provider>
            {framed && (
              <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
                <View style={styles.status}>
                  <Text style={{ fontFamily: f.semi, fontSize: 16, color: ink }}>9:41</Text>
                  <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                    <Ionicons name="cellular" size={16} color={ink} />
                    <Ionicons name="wifi" size={17} color={ink} />
                    <Ionicons name="battery-full" size={23} color={ink} />
                  </View>
                </View>
                <View style={styles.island} />
                <View style={[styles.homeBar, path === '/welcome' && { backgroundColor: c.white }]} />
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

/** Lets a mouse drag the sideways lists (salons, dates) the way a finger would. */
function useDragToScroll(on: boolean) {
  useEffect(() => {
    if (!on) return;
    let list: HTMLElement | null = null;
    let startX = 0;
    let startLeft = 0;
    let dragged = false;
    const down = (e: MouseEvent) => {
      dragged = false;
      list = e.target as HTMLElement | null;
      while (list && !(list.scrollWidth > list.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(list).overflowX))) list = list.parentElement;
      startX = e.clientX;
      startLeft = list?.scrollLeft ?? 0;
    };
    const move = (e: MouseEvent) => {
      if (!list) return;
      if (Math.abs(e.clientX - startX) > 5) dragged = true;
      if (dragged) list.scrollLeft = startLeft - (e.clientX - startX);
    };
    const up = () => { list = null; };
    const click = (e: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      e.stopPropagation();
      e.preventDefault();
    };
    const noDrag = (e: Event) => e.preventDefault();
    window.addEventListener('mousedown', down, true);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('click', click, true);
    window.addEventListener('dragstart', noDrag);
    return () => {
      window.removeEventListener('mousedown', down, true);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('click', click, true);
      window.removeEventListener('dragstart', noDrag);
    };
  }, [on]);
}

const styles = StyleSheet.create({
  fill: { flex: 1, width: '100%' },
  page: { alignItems: 'center', justifyContent: 'center', backgroundColor: c.slot },
  phone: { width: W + BEZEL * 2, height: H + BEZEL * 2, padding: BEZEL, borderRadius: 66, backgroundColor: '#17111F', transformOrigin: 'top left', boxShadow: `0 30px 70px ${shade(0.35)}` },
  screen: { width: W, height: H, borderRadius: 54, overflow: 'hidden', backgroundColor: c.bg },
  status: { position: 'absolute', top: 17, left: 48, right: 28, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  island: { position: 'absolute', top: 11, left: (W - 120) / 2, width: 120, height: 35, borderRadius: 18, backgroundColor: '#17111F' },
  homeBar: { position: 'absolute', bottom: 8, left: (W - 136) / 2, width: 136, height: 5, borderRadius: 3, backgroundColor: homeBar },
});
