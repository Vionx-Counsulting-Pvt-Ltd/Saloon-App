import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { RoseExplore } from '@/components/rose/RoseExplore';
import { Chip, Empty, Icon, Muted, SalonCard, Screen, s } from '@/components/ui';
import { getService, salons, type Tier } from '@/lib/catalog';
import { c, isPink } from '@/lib/theme';

const TIERS: (Tier | 'All')[] = ['All', 'VIP', 'Premier', 'Standard'];

function Salons() {
  const { category } = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<Tier | 'All'>('All');
  const q = query.trim().toLowerCase();
  const clearCategory = () => router.setParams({ category: undefined });

  const found = salons
    .filter((x) => {
      const list = x.serviceIds.map(getService);
      const text = [x.name, x.area, ...list.map((i) => `${i.name} ${i.category}`)].join(' ').toLowerCase();
      return (tier === 'All' || x.tier === tier) && (!category || list.some((i) => i.category === category && !i.addOn)) && text.includes(q);
    })
    .sort((a, b) => b.rating - a.rating);

  return (
    <Screen tab title="Salons near you">
      <View style={[s.input, { paddingLeft: 14 }]}>
        <Icon name="search" size={18} color={c.muted} />
        <TextInput accessibilityLabel="Search salons" placeholder="Search by name, area or service" placeholderTextColor={c.muted} value={query} onChangeText={setQuery} autoCorrect={false} style={s.inputText} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {category && <Chip on label={`${category}  ✕`} onPress={clearCategory} />}
        {TIERS.map((x) => <Chip key={x} label={x} on={tier === x} onPress={() => setTier(x)} />)}
      </ScrollView>
      <Muted>{found.length} {found.length === 1 ? 'salon' : 'salons'} · sorted by rating</Muted>
      {found.map((x) => <SalonCard key={x.id} salon={x} />)}
      {!found.length && <Empty icon="search-outline" title="No salons match" body="Try another service or area, or clear the filters." action="Clear filters" onPress={() => { setQuery(''); setTier('All'); clearCategory(); }} />}
    </Screen>
  );
}

export default isPink ? RoseExplore : Salons;
