import { getSalon, getService } from './catalog.ts';
import { toDate } from './schedule.ts';
import type { Booking } from './types.ts';

export type Offer = { code: string; title: string; detail: string };
export const offers: Offer[] = [
  { code: 'WELCOME500', title: 'LKR 500 off your first visit', detail: 'New customers · any salon' },
  { code: 'COLOUR15', title: '15% off hair colour', detail: 'Weekdays, starting before 12:00' },
  { code: 'GLOW20', title: '20% off bridal trials', detail: 'At VIP and Premier salons' },
  { code: 'RELAX', title: 'Free scalp massage', detail: 'With a haircut over LKR 3,000 · add the massage to your booking' },
];
export const POINTS_BLOCK = 500; // 500 points = LKR 500

type Cart = { salonId: string; serviceIds: string[]; date: string; time: string | null };
export const subtotalOf = (serviceIds: string[]) => serviceIds.reduce((n, id) => n + getService(id).price, 0);

/** Discount for a code, or the reason it does not apply. */
export function applyPromo(code: string, cart: Cart, pastBookings: Booking[]): { discount: number } | { error: string } {
  const has = (id: string) => cart.serviceIds.includes(id);
  switch (code.trim().toUpperCase()) {
    case 'WELCOME500':
      if (pastBookings.some((b) => !b.cancelled)) return { error: 'This code is for your first booking only.' };
      return { discount: Math.min(500, subtotalOf(cart.serviceIds)) };
    case 'COLOUR15': {
      if (!has('colour')) return { error: 'Add hair colour to use this code.' };
      const day = toDate(cart.date).getDay();
      const early = cart.time !== null && Number(cart.time.split(':')[0]) < 12;
      if (day === 0 || day === 6 || !early) return { error: 'Valid on weekdays, starting before 12:00.' };
      return { discount: Math.round(getService('colour').price * 0.15) };
    }
    case 'GLOW20':
      if (!has('bridal')) return { error: 'Add a bridal trial to use this code.' };
      if (getSalon(cart.salonId).tier === 'Standard') return { error: 'Valid at VIP and Premier salons.' };
      return { discount: Math.round(getService('bridal').price * 0.2) };
    case 'RELAX':
      if (!has('cut')) return { error: 'Valid with a haircut over LKR 3,000.' };
      if (!has('massage')) return { error: 'Add the scalp massage to use this code.' };
      return { discount: getService('massage').price };
    default:
      return { error: 'We don’t recognise that code.' };
  }
}

export function priceCart(cart: Cart, opts: { promoCode?: string; usePoints: boolean; balance: number; pastBookings: Booking[] }) {
  const subtotal = subtotalOf(cart.serviceIds);
  const promo = opts.promoCode ? applyPromo(opts.promoCode, cart, opts.pastBookings) : null;
  const discount = promo && 'discount' in promo ? promo.discount : 0;
  const canUsePoints = opts.balance >= POINTS_BLOCK && subtotal - discount >= POINTS_BLOCK;
  const pointsUsed = opts.usePoints && canUsePoints ? POINTS_BLOCK : 0;
  return {
    subtotal,
    discount,
    promoError: promo && 'error' in promo ? promo.error : null,
    canUsePoints,
    pointsUsed,
    total: subtotal - discount - pointsUsed,
  };
}
export const lkr = (n: number) => `LKR\u00a0${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
