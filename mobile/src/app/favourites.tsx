import { router } from 'expo-router';
import { Empty, SalonCard, Screen, SignInPrompt } from '@/components/ui';
import { salons } from '@/lib/catalog';
import { useStore } from '@/lib/store';

export default function Favourites() {
  const { data, signedIn } = useStore();
  const saved = salons.filter((x) => data.favourites.includes(x.id));
  return (
    <Screen back title="Favourites">
      {!signedIn && <SignInPrompt body="Log in to save salons you like." />}
      {signedIn && !saved.length && <Empty icon="heart-outline" title="No favourites yet" body="Tap the heart on a salon to save it here." action="Find a salon" onPress={() => router.navigate('/salons')} />}
      {saved.map((x) => <SalonCard key={x.id} salon={x} />)}
    </Screen>
  );
}
