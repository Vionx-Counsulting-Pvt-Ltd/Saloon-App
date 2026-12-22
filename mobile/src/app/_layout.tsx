import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Poppins_500Medium } from '@expo-google-fonts/poppins';
import { Rubik_400Regular, Rubik_500Medium, Rubik_600SemiBold } from '@expo-google-fonts/rubik';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PhoneFrame } from '@/components/PhoneFrame';
import { StoreProvider, useStore } from '@/lib/store';
import { c, isPink, lightStatus } from '@/lib/theme';

const fonts = isPink
  ? { Poppins_500Medium, Rubik_400Regular, Rubik_500Medium, Rubik_600SemiBold }
  : { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, PlayfairDisplay_700Bold };

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function App() {
  const { ready, session } = useStore();
  const [loaded, fontError] = useFonts({ ...fonts, ...Ionicons.font });
  const path = usePathname();
  const show = ready && (loaded || !!fontError);
  useEffect(() => {
    if (show) SplashScreen.hideAsync();
  }, [show]);
  if (!show) return null;
  return (
    <PhoneFrame>
      <StatusBar style={lightStatus(path) ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Protected guard={session !== null}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="salon/[id]" />
          <Stack.Screen name="service/[id]" />
          <Stack.Screen name="book" />
          <Stack.Screen name="pay" />
          <Stack.Screen name="reschedule/[id]" />
          <Stack.Screen name="offers" />
          <Stack.Screen name="rewards" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="edit-profile" />
          <Stack.Screen name="favourites" />
        </Stack.Protected>
      </Stack>
    </PhoneFrame>
  );
}
