import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEMO, cleanEmail, register, signIn } from './auth';
import { getSalon } from './catalog';
import { REVIEW_POINTS } from './loyalty';
import { addDays, dateKey, formatDay, formatTime } from './schedule';
import type { Booking, Draft, Notice, Profile, UserData } from './types';

type Session = { kind: 'guest' } | { kind: 'user'; id: string };
type State = { session: Session | null; data: UserData };

const SESSION_KEY = 'session';
const dataKey = (id: string) => `data_${id}`;
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const emptyData = (profile: Partial<Profile> = {}): UserData => ({
  profile: { name: '', email: '', mobile: '', hairType: '', notes: '', ...profile },
  bookings: [],
  favourites: [],
  redemptions: [],
  notices: [],
  bonusPoints: 0,
});

function demoData(): UserData {
  const day = (n: number) => dateKey(addDays(new Date(), n));
  const past = { stylistId: 'dilani', parking: false, payment: 'salon' as const, pointsUsed: 0 };
  return {
    ...emptyData({ name: 'Nimali Perera', email: DEMO.email, mobile: '+94 77 123 4567', hairType: 'Wavy', notes: 'Sensitive skin. Avoid ammonia-based colour.' }),
    bonusPoints: 1125,
    favourites: ['a', 'c'],
    bookings: [
      { ...past, id: 'demo1', ref: 'SB-10412', salonId: 'a', serviceIds: ['cut'], date: day(-38), time: '10:00', total: 3500, review: { stars: 5, text: 'Sample review text.' } },
      { ...past, id: 'demo2', ref: 'SB-10977', salonId: 'c', stylistId: 'ruwani', serviceIds: ['facial'], date: day(-20), time: '15:00', total: 6000 },
    ],
  };
}

const notice = (title: string, body: string, href: Notice['href']): Notice => ({ id: uid(), title, body, href, at: Date.now(), read: false });

function useStoreValue() {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>({ session: null, data: emptyData() });
  const [draft, setDraft] = useState<Draft | null>(null);
  const { session, data } = state;

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(SESSION_KEY);
        if (saved) {
          const s = JSON.parse(saved) as Session;
          setState({ session: s, data: s.kind === 'user' ? await loadData(s.id) : emptyData() });
        }
      } catch (e) {
        console.warn('Could not restore the last session', e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (session?.kind === 'user') {
      AsyncStorage.setItem(dataKey(session.id), JSON.stringify(data)).catch((e) => console.warn('Could not save', e));
    }
  }, [session, data]);

  async function loadData(id: string, fresh = emptyData()) {
    const raw = await AsyncStorage.getItem(dataKey(id));
    return raw ? (JSON.parse(raw) as UserData) : fresh;
  }
  async function open(s: Session, d: UserData) {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setState({ session: s, data: d });
  }
  const edit = (fn: (d: UserData) => UserData) => setState((s) => ({ ...s, data: fn(s.data) }));
  const editBooking = (id: string, fn: (b: Booking) => Booking, n?: Notice) =>
    edit((d) => ({ ...d, bookings: d.bookings.map((b) => (b.id === id ? fn(b) : b)), notices: n ? [n, ...d.notices] : d.notices }));

  return {
    ready,
    session,
    signedIn: session?.kind === 'user',
    data,
    draft,
    setDraft,

    async login(email: string, password: string) {
      const id = await signIn(email, password);
      if (!id) return false;
      await open({ kind: 'user', id }, await loadData(id, cleanEmail(email) === DEMO.email ? demoData() : emptyData({ email: cleanEmail(email) })));
      return true;
    },
    async signUp(name: string, mobile: string, email: string, password: string) {
      const id = await register(email, password);
      if (!id) return false;
      await open(
        { kind: 'user', id },
        { ...emptyData({ name: name.trim(), mobile: mobile.trim(), email: cleanEmail(email) }), notices: [notice('Welcome', 'Use code WELCOME500 on your first booking.', '/offers')] },
      );
      return true;
    },
    continueAsGuest: () => open({ kind: 'guest' }, emptyData()),
    async logOut() {
      await AsyncStorage.removeItem(SESSION_KEY);
      setDraft(null);
      setState({ session: null, data: emptyData() });
    },

    updateProfile: (p: Partial<Profile>) => edit((d) => ({ ...d, profile: { ...d.profile, ...p } })),
    toggleFavourite: (id: string) =>
      edit((d) => ({ ...d, favourites: d.favourites.includes(id) ? d.favourites.filter((f) => f !== id) : [...d.favourites, id] })),
    addBooking(b: Omit<Booking, 'id' | 'ref'>) {
      const booking: Booking = { ...b, id: uid(), ref: `SB-${Math.floor(10000 + Math.random() * 90000)}` };
      edit((d) => ({
        ...d,
        bookings: [...d.bookings, booking],
        notices: [notice('Booking confirmed', `${formatDay(b.date)} at ${formatTime(b.time)} · ${getSalon(b.salonId).name}`, '/bookings'), ...d.notices],
      }));
      setDraft(null);
    },
    cancelBooking: (b: Booking) =>
      editBooking(b.id, (x) => ({ ...x, cancelled: true }), notice('Booking cancelled', `${formatDay(b.date)} · ${getSalon(b.salonId).name}`, '/bookings')),
    moveBooking: (b: Booking, date: string, time: string) =>
      editBooking(b.id, (x) => ({ ...x, date, time }), notice('Booking moved', `Now ${formatDay(date)} at ${formatTime(time)} · ${getSalon(b.salonId).name}`, '/bookings')),
    reviewBooking: (id: string, stars: number, text: string) =>
      editBooking(id, (x) => ({ ...x, review: { stars, text: text.trim() } }), notice(`You earned ${REVIEW_POINTS} points`, 'Thanks for your review.', '/rewards')),
    redeem: (r: { id: string; name: string; points: number }) =>
      edit((d) => ({ ...d, redemptions: [{ id: uid(), name: r.name, points: r.points, date: dateKey(new Date()) }, ...d.redemptions] })),
    markRead: () => edit((d) => (d.notices.some((n) => !n.read) ? { ...d, notices: d.notices.map((n) => ({ ...n, read: true })) } : d)),
  };
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext.Provider value={useStoreValue()}>{children}</StoreContext.Provider>;
}
export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
