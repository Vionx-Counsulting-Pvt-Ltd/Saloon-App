export type Booking = {
  id: string;
  ref: string;
  salonId: string;
  serviceIds: string[];
  stylistId: string;
  date: string; // YYYY-MM-DD, local time
  time: string; // HH:MM, local time
  parking: boolean;
  payment: 'card' | 'lankaqr' | 'salon';
  promoCode?: string;
  pointsUsed: number;
  total: number;
  cancelled?: boolean;
  review?: { stars: number; text: string };
};
export type Profile = { name: string; email: string; mobile: string; hairType: string; notes: string };
export type Redemption = { id: string; name: string; points: number; date: string };
export type Notice = { id: string; title: string; body: string; at: number; read: boolean; href: '/bookings' | '/rewards' | '/offers' };
export type UserData = {
  profile: Profile;
  bookings: Booking[];
  favourites: string[];
  redemptions: Redemption[];
  notices: Notice[];
  bonusPoints: number;
};
export type Draft = {
  salonId: string;
  serviceIds: string[];
  stylistId: string;
  date: string;
  time: string | null;
  parking: boolean;
  promoCode?: string;
};
