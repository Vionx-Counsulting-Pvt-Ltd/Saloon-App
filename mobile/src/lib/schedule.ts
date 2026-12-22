import { CLOSE_HOUR, OPEN_HOUR, getService } from './catalog.ts';
import type { Booking } from './types.ts';

const pad = (n: number) => String(n).padStart(2, '0');
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HOUR = 3600_000;

export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDate = (date: string, time = '00:00') => {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const dayParts = (date: string) => {
  const d = toDate(date);
  return { dow: DOW[d.getDay()], day: d.getDate(), month: MON[d.getMonth()] };
};
export const formatDay = (date: string) => {
  const p = dayParts(date);
  return `${p.dow} ${p.day} ${p.month}`;
};
export const formatTime = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
};
export const nextDays = (count: number, now = new Date()) =>
  Array.from({ length: count }, (_, i) => dateKey(addDays(now, i)));

export const totalMinutes = (serviceIds: string[]) => serviceIds.reduce((n, id) => n + getService(id).minutes, 0);
export const formatMinutes = (n: number) => {
  const h = Math.floor(n / 60);
  return [h ? `${h} hr` : '', n % 60 ? `${n % 60} min` : ''].filter(Boolean).join(' ');
};
export const isOpen = (now = new Date()) => now.getHours() >= OPEN_HOUR && now.getHours() < CLOSE_HOUR;

export const bookingStart = (b: Pick<Booking, 'date' | 'time'>) => toDate(b.date, b.time).getTime();
export const bookingEnd = (b: Pick<Booking, 'date' | 'time' | 'serviceIds'>) =>
  bookingStart(b) + totalMinutes(b.serviceIds) * 60_000;
export const isPast = (b: Booking, now = Date.now()) => bookingEnd(b) <= now;
/** Bookings can be changed or cancelled free of charge up to 3 hours before the start. */
export const canChange = (b: Booking, now = Date.now()) => !b.cancelled && bookingStart(b) - now >= 3 * HOUR;

// Stands in for other customers' bookings until the ERP calendar is connected.
function sampleBusy(salonId: string, stylistId: string, date: string, time: string) {
  let h = 7;
  for (const c of `${salonId}${stylistId}${date}${time}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 5 === 0;
}

export type Slot = { time: string; available: boolean };
export function slotsFor(args: {
  salonId: string;
  stylistId: string;
  date: string;
  serviceIds: string[];
  bookings: Booking[];
  ignoreBookingId?: string;
  now?: number;
}): Slot[] {
  const { salonId, stylistId, date, serviceIds, bookings, ignoreBookingId, now = Date.now() } = args;
  const length = Math.max(totalMinutes(serviceIds), 15) * 60_000;
  const close = toDate(date, `${CLOSE_HOUR}:00`).getTime();
  const mine = bookings.filter((b) => !b.cancelled && b.id !== ignoreBookingId && b.date === date);
  const out: Slot[] = [];
  for (let m = OPEN_HOUR * 60; m < CLOSE_HOUR * 60; m += 30) {
    const time = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    const start = toDate(date, time).getTime();
    const end = start + length;
    const clash = mine.some((b) => start < bookingEnd(b) && end > bookingStart(b));
    out.push({ time, available: start > now && end <= close && !clash && !sampleBusy(salonId, stylistId, date, time) });
  }
  return out;
}
export function nextFree(salonId: string, bookings: Booking[], now = new Date()) {
  for (const date of nextDays(14, now)) {
    const slot = slotsFor({ salonId, stylistId: 'any', date, serviceIds: [], bookings, now: now.getTime() }).find((s) => s.available);
    if (slot) return `${date === dateKey(now) ? 'today' : formatDay(date)} ${formatTime(slot.time)}`;
  }
  return null;
}
