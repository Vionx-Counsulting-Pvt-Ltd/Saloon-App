import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, f, isPink } from '@/lib/theme';
import { loginArt } from '@/lib/images';
import { Icon, IconButton, Screen, T, goBack, s } from './ui';

export function AuthPage({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const inset = useSafeAreaInsets();
  if (isPink) {
    // Same look as the welcome page: dark portrait on top, form on a rounded sheet.
    return (
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#000' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.column, { paddingTop: Math.max(inset.top, 12) + 6, paddingHorizontal: 20, paddingBottom: 48, minHeight: Math.max(inset.top, 12) + 198, justifyContent: 'space-between', overflow: 'hidden' }]}>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, aspectRatio: 780 / 540 }}><Image source={loginArt} style={{ width: '100%', height: '100%' }} /></View>
          <View style={{ minHeight: 44 }}>{router.canGoBack() && <IconButton icon="chevron-back" label="Back" onPress={goBack} />}</View>
          <View style={{ width: '58%', gap: 4 }}>
            <Text accessibilityRole="header" style={{ fontFamily: f.serif, fontSize: 25, lineHeight: 32, color: c.white }}>{title}</Text>
            <T size={13} color="#E9E2E1" style={{ lineHeight: 19 }}>{sub}</T>
          </View>
        </View>
        <View style={{ flex: 1, marginTop: -28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: c.bg, overflow: 'hidden' }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: inset.bottom + 24 }}>
            <View style={[s.column, { padding: 20, paddingTop: 24, gap: 14 }]}>{children}</View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    );
  }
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
