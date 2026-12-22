import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Muted, Pill, Screen, T, s } from '@/components/ui';
import { offers } from '@/lib/pricing';

export default function Offers() {
  return (
    <Screen back title="Offers & deals">
      <Muted>Enter a code on the Review & pay screen.</Muted>
      {offers.map((o) => (
        <Card key={o.code} style={[s.row, { padding: 16 }]}>
          <View style={{ flex: 1, gap: 6 }}><T w="semi" size={15}>{o.title}</T><Muted size={12}>{o.detail}</Muted><Pill label={o.code} /></View>
          <Button small kind="outline" label="Book" onPress={() => router.navigate('/salons')} />
        </Card>
      ))}
    </Screen>
  );
}
