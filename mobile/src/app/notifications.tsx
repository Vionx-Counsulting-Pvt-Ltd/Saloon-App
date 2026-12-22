import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Card, Empty, Muted, Screen, SignInPrompt, T } from '@/components/ui';
import { dateKey, formatDay } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { c } from '@/lib/theme';

export default function Notifications() {
  const { data, signedIn, markRead } = useStore();
  const [unread] = useState(() => new Set(data.notices.filter((n) => !n.read).map((n) => n.id)));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- mark once, when the screen opens
  useEffect(() => { if (signedIn) markRead(); }, []);
  return (
    <Screen back title="Notifications">
      {!signedIn && <SignInPrompt body="Booking updates appear here once you log in." />}
      {signedIn && !data.notices.length && <Empty icon="notifications-outline" title="Nothing new" body="We’ll post booking updates and rewards here." />}
      {data.notices.map((n) => (
        <Pressable key={n.id} accessibilityRole="button" onPress={() => router.navigate(n.href)}>
          <Card style={{ flexDirection: 'row', gap: 12, padding: 16 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, marginTop: 6, backgroundColor: unread.has(n.id) ? c.accent : 'transparent' }} />
            <View style={{ flex: 1, gap: 3 }}><T w="semi">{n.title}</T><Muted>{n.body}</Muted></View>
            <Muted size={11}>{formatDay(dateKey(new Date(n.at)))}</Muted>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
