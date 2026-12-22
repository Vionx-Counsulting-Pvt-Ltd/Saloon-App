import { useState } from 'react';
import { View } from 'react-native';
import { LoyaltyCard } from '@/components/LoyaltyCard';
import { Button, Card, H2, Icon, Muted, Row, Screen, SignInPrompt, T } from '@/components/ui';
import { loyalty, rewards, tiers } from '@/lib/loyalty';
import { formatDay } from '@/lib/schedule';
import { useStore } from '@/lib/store';
import { c } from '@/lib/theme';

export default function Rewards() {
  const { data, signedIn, redeem } = useStore();
  const [asking, setAsking] = useState<string>();
  if (!signedIn) return <Screen back title="Rewards"><SignInPrompt body="Log in to earn and spend loyalty points." /></Screen>;
  const l = loyalty(data);
  return (
    <Screen back title="Rewards">
      <LoyaltyCard />
      <H2>Membership tiers</H2>
      <Card>{tiers.map((t, i) => <Row key={t.name} title={t.name === l.tier.name ? `${t.name} · your tier` : t.name} sub={t.perk} value={`${t.from.toLocaleString('en-US')}+`} last={i === tiers.length - 1} />)}</Card>
      <H2>Redeem</H2>
      <Card>
        {rewards.map((r, i) => (
          <Row key={r.id} title={r.name} sub={`${r.points} points`} last={i === rewards.length - 1}>
            {asking === r.id
              ? <View style={{ flexDirection: 'row', gap: 6 }}><Button small kind="outline" label="No" onPress={() => setAsking(undefined)} /><Button small label="Confirm" onPress={() => { redeem(r); setAsking(undefined); }} /></View>
              : <Button small kind="outline" label="Redeem" disabled={l.balance < r.points} onPress={() => setAsking(r.id)} />}
          </Row>
        ))}
      </Card>
      {data.redemptions.length > 0 && <Card style={{ flexDirection: 'row', gap: 10, padding: 14, backgroundColor: c.tint }}><Icon name="gift-outline" color={c.accentText} /><T size={13} style={{ flex: 1 }}>Show this screen at the salon to claim: {data.redemptions.map((r) => r.name).join(', ')}</T></Card>}
      <H2>Points history</H2>
      {l.history.length ? <Card>{l.history.map((h, i) => <Row key={h.id} title={h.label} sub={formatDay(h.date)} value={`${h.points > 0 ? '+' : '–'} ${Math.abs(h.points)}`} last={i === l.history.length - 1} />)}</Card> : <Muted>Points appear here after your first visit.</Muted>}
    </Screen>
  );
}
