import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Button, Chip, Empty, Icon, Muted, SalonCard, Screen, T, s } from '@/components/ui';
import { getService, salons, services, type Category, type Tier } from '@/lib/catalog';
import { serviceImages } from '@/lib/images';
import { lkr } from '@/lib/pricing';
import { formatMinutes } from '@/lib/schedule';
import { c, shadow } from '@/lib/theme';

const CATEGORIES: ('All' | Category)[] = ['All', 'Hair', 'Skin', 'Nails', 'Bridal', 'Barber', 'Spa'];
const TIERS: ('All' | Tier)[] = ['All', 'VIP', 'Premier', 'Standard'];

export function RoseExplore() {
  const params = useLocalSearchParams<{ view?: string }>();
  const view = params.view === 'salons' ? 'salons' : 'services';
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(false);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [tier, setTier] = useState<(typeof TIERS)[number]>('All');
  const q = query.trim().toLowerCase();
  const clear = () => { setQuery(''); setCategory('All'); setTier('All'); };

  const foundServices = services.filter((x) => !x.addOn && (category === 'All' || x.category === category) && `${x.name} ${x.category}`.toLowerCase().includes(q));
  const foundSalons = salons
    .filter((x) => (tier === 'All' || x.tier === tier) && [x.name, x.area, ...x.serviceIds.map((id) => getService(id).name)].join(' ').toLowerCase().includes(q))
    .sort((a, b) => b.rating - a.rating);
  const none = view === 'services' ? !foundServices.length : !foundSalons.length;

  return (
    <Screen
      tab
      title={view === 'services' ? 'Our services' : 'Our salons'}
      sub={view === 'services' ? 'Find the right service for you' : 'Find a salon near you'}
      top={
        <View style={[s.input, { height: 54, paddingLeft: 14, paddingRight: 5, borderColor: c.line, ...shadow }]}>
          <Icon name="search" size={20} color={c.muted} />
          <TextInput accessibilityLabel="Search" placeholder={view === 'services' ? 'Search services…' : 'Search salons or areas…'} placeholderTextColor={c.muted} value={query} onChangeText={setQuery} autoCorrect={false} style={s.inputText} />
          <Pressable accessibilityRole="button" accessibilityLabel="Filters" accessibilityState={{ expanded: filters }} onPress={() => setFilters(!filters)} style={{ width: 44, height: 44, borderRadius: 11, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="options-outline" color={c.white} />
          </Pressable>
        </View>
      }>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="Services" on={view === 'services'} onPress={() => router.setParams({ view: 'services' })} />
        <Chip label="Salons" on={view === 'salons'} onPress={() => router.setParams({ view: 'salons' })} />
      </View>
      {filters && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
          {view === 'services'
            ? CATEGORIES.map((x) => <Chip key={x} label={x} on={category === x} onPress={() => setCategory(x)} />)
            : TIERS.map((x) => <Chip key={x} label={x} on={tier === x} onPress={() => setTier(x)} />)}
        </ScrollView>
      )}
      {view === 'services' && foundServices.length > 0 && (
        <View>
          {foundServices.map((x, i) => (
            <View key={x.id} style={[s.row, { gap: 14, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }]}>
              <Image source={serviceImages[x.id]} style={{ width: 78, height: 78, borderRadius: 18 }} />
              <View style={{ flex: 1, gap: 3 }}><T w="medium" size={16}>{x.name}</T><Muted size={13}>{x.category} · {formatMinutes(x.minutes)}</Muted><T w="medium" size={15} color={c.accentText}>{lkr(x.price)}</T></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Book ${x.name}`} onPress={() => router.push({ pathname: '/service/[id]', params: { id: x.id } })} style={{ height: 44, paddingHorizontal: 18, borderRadius: 13, backgroundColor: c.primary, justifyContent: 'center' }}><T w="medium" color={c.white}>Book</T></Pressable>
            </View>
          ))}
        </View>
      )}
      {view === 'salons' && foundSalons.map((x) => <SalonCard key={x.id} salon={x} />)}
      {none && <Empty icon="search-outline" title="Nothing matches" body="Try another word, or clear the filters." action="Clear filters" onPress={clear} />}
      {view === 'services' && !none && <Button kind="outline" label="Browse by salon" onPress={() => router.setParams({ view: 'salons' })} />}
    </Screen>
  );
}
