import { isPast } from './schedule.ts';
import type { UserData } from './types.ts';

export const tiers = [
  { name: 'Silver', from: 0, perk: '1 point for every LKR 100 spent' },
  { name: 'Gold', from: 1500, perk: 'Free add-on each month' },
  { name: 'Platinum', from: 3000, perk: '10% off every visit' },
];
export const rewards = [
  { id: 'massage', name: 'Free scalp massage', points: 800 },
  { id: 'nailart', name: 'Nail art upgrade', points: 1000 },
];
export const REVIEW_POINTS = 20;

/** Points come from completed visits and reviews; the tier uses everything earned, so redeeming never lowers it. */
export function loyalty(data: UserData, now = Date.now()) {
  const history: { id: string; label: string; date: string; points: number }[] = [];
  let used = 0;
  for (const b of data.bookings) {
    if (b.cancelled) continue;
    used += b.pointsUsed;
    if (b.pointsUsed) history.push({ id: `${b.id}-used`, label: 'Used on a booking', date: b.date, points: -b.pointsUsed });
    if (isPast(b, now)) history.push({ id: b.id, label: 'Completed visit', date: b.date, points: Math.floor(b.total / 100) });
    if (b.review) history.push({ id: `${b.id}-review`, label: 'Review posted', date: b.date, points: REVIEW_POINTS });
  }
  for (const r of data.redemptions) {
    used += r.points;
    history.push({ id: r.id, label: `Redeemed: ${r.name}`, date: r.date, points: -r.points });
  }
  const earned = data.bonusPoints + history.filter((h) => h.points > 0).reduce((n, h) => n + h.points, 0);
  const index = tiers.findLastIndex((t) => earned >= t.from);
  history.sort((a, b) => b.date.localeCompare(a.date));
  return { earned, balance: earned - used, tier: tiers[index], next: tiers.at(index + 1) ?? null, history };
}
