import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Salon, Tier } from '@/lib/catalog';
import { salonImages } from '@/lib/images';
import { nextFree } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { MAX_WIDTH, c, f, isPink, shade, shadow } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const Icon = ({ name, size = 20, color = c.primary }: { name: IconName; size?: number; color?: string }) => <Ionicons name={name} size={size} color={color} />;

export function T({ size = 14, w = 'body', color = c.ink, style, children, lines }: { size?: number; w?: keyof typeof f; color?: string; style?: StyleProp<TextStyle>; children: ReactNode; lines?: number }) {
  return <Text numberOfLines={lines} style={[{ fontFamily: f[w], fontSize: size, color }, style]}>{children}</Text>;
}
export const Muted = ({ size = 13, children, style }: { size?: number; children: ReactNode; style?: StyleProp<TextStyle> }) => <T size={size} color={c.muted} style={style}>{children}</T>;
export const H2 = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <View style={[s.between, { marginTop: 4 }]}><Text accessibilityRole="header" style={{ fontFamily: f.serif, fontSize: 19, color: c.ink }}>{children}</Text>{right}</View>
);

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/home');
}

type ScreenProps = { title?: string; sub?: string; back?: boolean; tab?: boolean; footer?: ReactNode; hero?: ReactNode; top?: ReactNode; children: ReactNode };

/** Rose header that stays in place, with the page on a rounded sheet below. `top` sits across the edge of the two. */
function RoseHeader({ title, sub, back, top }: Pick<ScreenProps, 'title' | 'sub' | 'back' | 'top'>) {
  const inset = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: c.primary, zIndex: 1 }}>
      <View style={[s.column, { paddingTop: inset.top + 12, paddingHorizontal: 20, paddingBottom: top ? 44 : 20 }]}>
        <View style={[s.row, { minHeight: 44, gap: 4 }]}>
          {back && (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={{ width: 44, height: 44, marginLeft: -12, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="chevron-back" size={24} color={c.white} />
            </Pressable>
          )}
          <Text accessibilityRole="header" style={{ fontFamily: f.serif, fontSize: 25, color: c.white, flex: 1 }}>{title}</Text>
        </View>
        {sub && <T color={c.onDark}>{sub}</T>}
      </View>
      <View style={{ height: 26, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: c.bg }} />
      {top && <View style={[s.column, { position: 'absolute', bottom: 0, alignSelf: 'center', paddingHorizontal: 20 }]}>{top}</View>}
    </View>
  );
}

/** Scrolling page. `title` adds a header; tab pages pass `tab` so the menu never hides content. */
export function Screen({ title, sub, back, tab, footer, hero, top, children }: ScreenProps) {
  const inset = useSafeAreaInsets();
  const rose = isPink && !!title;
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {rose && <RoseHeader title={title} sub={sub} back={back} top={top} />}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: tab ? inset.bottom + 104 : 32 }}>
        <View style={s.column}>
          {hero}
          <View style={{ padding: 20, paddingTop: rose ? (top ? 16 : 0) : hero ? 20 : inset.top + 20, gap: 16 }}>
            {title && !rose && (
              <View style={s.row}>
                {back && <IconButton icon="chevron-back" label="Back" onPress={goBack} />}
                <Text accessibilityRole="header" style={{ fontFamily: f.serif, fontSize: 26, color: c.ink, flex: 1 }}>{title}</Text>
              </View>
            )}
            {!rose && top}
            {children}
          </View>
        </View>
      </ScrollView>
      {footer && <View style={s.footer}><View style={[s.column, s.between, { padding: 16, paddingHorizontal: 20, paddingBottom: Math.max(inset.bottom, 16) }]}>{footer}</View></View>}
    </KeyboardAvoidingView>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.card, style]}>{children}</View>;
export const DarkCard = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <LinearGradient colors={[c.mid, c.dark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 20, gap: 10, boxShadow: `0 18px 36px ${shade(0.28)}` }, style]}>{children}</LinearGradient>
);

type ButtonKind = 'primary' | 'outline' | 'accent' | 'danger';
export function Button({ label, onPress, kind = 'primary', small, disabled, style }: { label: string; onPress: () => void; kind?: ButtonKind; small?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const look = {
    primary: { bg: c.primary, fg: c.white, border: c.primary },
    accent: { bg: c.accent, fg: isPink ? c.accentText : c.dark, border: c.accent },
    outline: { bg: c.white, fg: isPink ? c.accentText : c.primary, border: c.primary },
    danger: { bg: c.white, fg: c.red, border: c.border },
  }[kind];
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, { height: small ? 44 : 52, borderRadius: isPink && small ? 14 : 26, backgroundColor: look.bg, borderColor: look.border, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}>
      <T w="semi" size={small ? 13 : 15} color={look.fg}>{label}</T>
    </Pressable>
  );
}
export const IconButton = ({ icon, label, onPress, dot }: { icon: IconName; label: string; onPress: () => void; dot?: boolean }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.iconButton}>
    <Icon name={icon} />
    {dot && <View style={s.dot} />}
  </Pressable>
);
export const TextLink = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="link" onPress={onPress} hitSlop={12}><T w="semi" size={13} color={c.accentText}>{label}</T></Pressable>
);
export const Chip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[s.chip, on && { backgroundColor: c.primary, borderColor: c.primary }]}>
    <T w="semi" size={13} color={on ? c.white : c.ink}>{label}</T>
  </Pressable>
);
export const Pill = ({ label, tone = 'info' }: { label: string; tone?: 'info' | 'ok' | 'bad' | 'dark' }) => {
  const [bg, fg] = { info: [c.tint, isPink ? c.accentText : c.primary], ok: [c.greenBg, c.green], bad: [c.redBg, c.red], dark: [c.primary, c.accentLight] }[tone];
  return <View style={{ backgroundColor: bg, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' }}><T w="bold" size={11} color={fg}>{label}</T></View>;
};
export const TierPill = ({ tier }: { tier: Tier }) => <Pill label={tier.toUpperCase()} tone={tier === 'VIP' ? 'dark' : 'info'} />;

export function Row({ title, sub, value, href, onPress, last, children }: { title: string; sub?: string; value?: string; href?: Href; onPress?: () => void; last?: boolean; children?: ReactNode }) {
  const press = onPress ?? (href ? () => router.push(href) : undefined);
  const style = [s.listRow, last && { borderBottomWidth: 0 }];
  const body = (
    <>
      <View style={{ flex: 1, gap: 2 }}><T w="medium">{title}</T>{sub && <Muted size={12}>{sub}</Muted>}</View>
      {value !== undefined && <T w="semi" size={13} style={{ flexShrink: 1, textAlign: 'right' }}>{value}</T>}
      {children}
      {press && <Icon name="chevron-forward" size={16} color={c.muted} />}
    </>
  );
  // A disabled Pressable would also disable any button inside the row.
  return press ? <Pressable accessibilityRole="button" onPress={press} style={style}>{body}</Pressable> : <View style={style}>{body}</View>;
}

export function Field({ label, error, secure, ...input }: { label: string; error?: string; secure?: boolean } & TextInputProps) {
  const [hidden, setHidden] = useState(true);
  return (
    <View style={{ gap: 6 }}>
      <T w="semi" size={13}>{label}</T>
      <View style={[s.input, input.multiline && { height: 92, alignItems: 'flex-start' }, error && { borderColor: c.red }]}>
        <TextInput accessibilityLabel={label} placeholderTextColor={c.muted} secureTextEntry={secure && hidden} {...input}
          style={[s.inputText, input.multiline && { paddingTop: 12, textAlignVertical: 'top' }]} />
        {secure && (
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show password' : 'Hide password'} onPress={() => setHidden(!hidden)} style={{ width: 44, height: 46, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} color={c.muted} />
          </Pressable>
        )}
      </View>
      {error && <ErrorText>{error}</ErrorText>}
    </View>
  );
}
export const ErrorText = ({ children }: { children: ReactNode }) => <Text accessibilityRole="alert" style={{ fontFamily: f.medium, fontSize: 13, color: c.red }}>{children}</Text>;
export const Stars = ({ n, size = 14 }: { n: number; size?: number }) => (
  <View accessible accessibilityLabel={`${n} out of 5 stars`} style={{ flexDirection: 'row', gap: 2 }}>
    {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name={i <= n ? 'star' : 'star-outline'} size={size} color={c.accentText} />)}
  </View>
);

export function Empty({ icon, title, body, action, onPress }: { icon: IconName; title: string; body: string; action?: string; onPress?: () => void }) {
  return (
    <Card style={{ alignItems: 'center', padding: 28, gap: 10 }}>
      <Icon name={icon} size={34} color={c.accentText} />
      <T w="semi" size={16} style={{ textAlign: 'center' }}>{title}</T>
      <Muted style={{ textAlign: 'center', lineHeight: 19 }}>{body}</Muted>
      {action && onPress && <Button small label={action} onPress={onPress} />}
    </Card>
  );
}
export const SignInPrompt = ({ body }: { body: string }) => <Empty icon="person-circle-outline" title="Log in to continue" body={body} action="Log in or sign up" onPress={() => router.push('/login')} />;

export function Heart({ salonId }: { salonId: string }) {
  const { data, signedIn, toggleFavourite } = useStore();
  const on = data.favourites.includes(salonId);
  return <IconButton icon={on ? 'heart' : 'heart-outline'} label={on ? 'Remove from favourites' : 'Save to favourites'} onPress={() => (signedIn ? toggleFavourite(salonId) : router.push('/login'))} />;
}
export function SalonCard({ salon, onPress }: { salon: Salon; onPress?: () => void }) {
  const { data } = useStore();
  const open = onPress ?? (() => router.push({ pathname: '/salon/[id]', params: { id: salon.id } }));
  const free = nextFree(salon.id, data.bookings);
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${salon.name}, ${salon.tier}, rated ${salon.rating}`} onPress={open} style={[s.card, { flexDirection: 'row', gap: 14, padding: 12 }]}>
        <Image source={salonImages[salon.id]} style={{ width: 96, height: 100, borderRadius: 14 }} />
        <View style={{ flex: 1, gap: 5, justifyContent: 'center' }}>
          <T w="semi" size={15} style={{ paddingRight: 44 }}>{salon.name}</T>
          <TierPill tier={salon.tier} />
          <Muted size={12}>★ {salon.rating} ({salon.reviewCount}) · {salon.area} · {salon.km} km</Muted>
          {free && <T w="semi" size={12} color={c.accentText}>Next free: {free}</T>}
        </View>
      </Pressable>
      <View style={{ position: 'absolute', right: 8, top: 8 }}><Heart salonId={salon.id} /></View>
    </View>
  );
}

export const s = StyleSheet.create({
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  card: { backgroundColor: c.white, borderRadius: 18, borderWidth: 1, borderColor: c.line, ...shadow },
  footer: { backgroundColor: c.white, borderTopWidth: 1, borderTopColor: c.line, boxShadow: `0 -10px 28px ${shade(0.08)}` },
  button: { borderRadius: 26, borderWidth: 1, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  iconButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: c.pick },
  chip: { height: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: c.border, backgroundColor: c.white, justifyContent: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
  input: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: c.white, overflow: 'hidden' },
  inputText: { flex: 1, minWidth: 0, height: '100%', paddingHorizontal: 14, fontFamily: f.body, fontSize: 16, color: c.ink, borderRadius: 13, outlineColor: c.primary, outlineOffset: -2 },
});
