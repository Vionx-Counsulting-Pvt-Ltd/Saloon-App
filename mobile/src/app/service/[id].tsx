import { router, useLocalSearchParams } from 'expo-router';
import { Empty, Muted, SalonCard, Screen } from '@/components/ui';
import { salons, services } from '@/lib/catalog';
import { lkr } from '@/lib/pricing';
import { formatMinutes } from '@/lib/schedule';

/** Pick a salon for a service, then go straight to booking it. */
export default function ChooseSalon() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const service = services.find((x) => x.id === id && !x.addOn);
  if (!service) return <Screen back title="Service"><Empty icon="alert-circle-outline" title="Service not found" body="It may no longer be offered." action="See all services" onPress={() => router.navigate('/salons')} /></Screen>;
  const list = salons.filter((x) => x.serviceIds.includes(service.id)).sort((a, b) => b.rating - a.rating);
  return (
    <Screen back title={service.name} sub={`${formatMinutes(service.minutes)} · ${lkr(service.price)}`}>
      <Muted size={14}>Choose a salon to see free times</Muted>
      {list.map((x) => <SalonCard key={x.id} salon={x} onPress={() => router.push({ pathname: '/book', params: { salon: x.id, services: service.id } })} />)}
    </Screen>
  );
}
