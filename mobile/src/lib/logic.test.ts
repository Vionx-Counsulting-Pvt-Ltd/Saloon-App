import assert from 'node:assert/strict';
import test from 'node:test';
import { getSalon, stylistsFor } from './catalog.ts';
import { loyalty } from './loyalty.ts';
import { applyPromo, lkr, priceCart } from './pricing.ts';
import { canChange, dateKey, formatTime, slotsFor, toDate } from './schedule.ts';
import type { Booking, UserData } from './types.ts';

const booking = (over: Partial<Booking> = {}): Booking => ({
  id: '1', ref: 'SB-1', salonId: 'a', serviceIds: ['cut'], stylistId: 'any', date: '2026-12-21', time: '10:00',
  parking: false, payment: 'salon', pointsUsed: 0, total: 3500, ...over,
});
const cart = { salonId: 'a', serviceIds: ['cut', 'massage'], date: '2026-12-23', time: '10:30' };
const user = (over: Partial<UserData> = {}): UserData => ({
  profile: { name: 'T', email: 't@example.com', mobile: '', hairType: '', notes: '' },
  bookings: [], favourites: [], redemptions: [], notices: [], bonusPoints: 0, ...over,
});

test('totals, promo and points add up', () => {
  const p = priceCart(cart, { promoCode: 'relax', usePoints: true, balance: 600, pastBookings: [] });
  assert.deepEqual([p.subtotal, p.discount, p.pointsUsed, p.total], [4700, 1200, 500, 3000]);
  assert.equal(priceCart(cart, { usePoints: true, balance: 499, pastBookings: [] }).pointsUsed, 0);
  assert.equal(lkr(1234567), 'LKR\u00a01,234,567');
});

test('promo rules', () => {
  assert.ok('error' in applyPromo('WELCOME500', cart, [booking()]));
  assert.ok('discount' in applyPromo('WELCOME500', cart, [booking({ cancelled: true })]));
  assert.ok('error' in applyPromo('NOPE', cart, []));
  const colour = { ...cart, serviceIds: ['colour'] };
  assert.deepEqual(applyPromo('COLOUR15', colour, []), { discount: 1425 });
  assert.ok('error' in applyPromo('COLOUR15', { ...colour, time: '12:00' }, []));
  assert.ok('error' in applyPromo('COLOUR15', { ...colour, date: '2026-12-26' }, []));
});

test('slots exclude the past, own bookings and anything running after closing', () => {
  const date = '2026-12-23';
  const now = toDate(date, '12:00').getTime();
  const own = booking({ date, time: '14:00', serviceIds: ['colour'] });
  const slots = slotsFor({ salonId: 'a', stylistId: 'any', date, serviceIds: ['cut'], bookings: [own], now });
  const open = slots.filter((s) => s.available).map((s) => s.time);
  assert.ok(open.length > 0);
  assert.ok(open.every((t) => t > '12:00' && t <= '19:00'));
  assert.ok(!open.some((t) => t > '13:15' && t < '16:00'));
  const again = slotsFor({ salonId: 'a', stylistId: 'any', date, serviceIds: ['cut'], bookings: [own], ignoreBookingId: '1', now });
  assert.ok(again.filter((s) => s.available).length >= open.length);
});

test('changes stop 3 hours before', () => {
  const b = booking();
  assert.ok(canChange(b, toDate(b.date, '07:00').getTime()));
  assert.ok(!canChange(b, toDate(b.date, '07:01').getTime()));
});

test('loyalty counts completed visits only and redeeming keeps the tier', () => {
  const now = toDate('2026-12-22', '12:00').getTime();
  const data = user({
    bonusPoints: 1480,
    bookings: [booking({ review: { stars: 5, text: '' } }), booking({ id: '2', date: '2026-12-30' }), booking({ id: '3', cancelled: true, pointsUsed: 500 })],
    redemptions: [{ id: 'r', name: 'x', points: 800, date: '2026-12-22' }],
  });
  const l = loyalty(data, now);
  assert.deepEqual([l.earned, l.balance, l.tier.name], [1535, 735, 'Gold']);
});

test('stylists must cover every chosen service', () => {
  assert.deepEqual(stylistsFor(getSalon('a'), ['cut', 'facial']), []);
  assert.deepEqual(stylistsFor(getSalon('a'), ['facial']).map((s) => s.id), ['ruwani']);
});

test('dates use local time', () => {
  assert.equal(dateKey(toDate('2026-01-05', '00:30')), '2026-01-05');
  assert.equal(formatTime('12:30'), '12:30 PM');
});
