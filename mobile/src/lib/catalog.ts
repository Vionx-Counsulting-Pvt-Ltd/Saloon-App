// Sample catalogue. Replace with data from the ERP salon module once its API exists.
export type Tier = 'VIP' | 'Premier' | 'Standard';
export type Category = 'Hair' | 'Skin' | 'Nails' | 'Bridal' | 'Barber' | 'Spa';
export type Service = { id: string; name: string; category: Category; minutes: number; price: number; addOn?: boolean };
export type Stylist = { id: string; name: string; role: string; categories: Category[] };
export type Salon = {
  id: string;
  name: string;
  area: string;
  tier: Tier;
  rating: number;
  reviewCount: number;
  km: number;
  about: string;
  serviceIds: string[];
  stylistIds: string[];
};

export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 20;

export const services: Service[] = [
  { id: 'cut', name: 'Haircut & blow-dry', category: 'Hair', minutes: 45, price: 3500 },
  { id: 'colour', name: 'Global hair colour', category: 'Hair', minutes: 120, price: 9500 },
  { id: 'keratin', name: 'Keratin treatment', category: 'Hair', minutes: 150, price: 18000 },
  { id: 'facial', name: 'Brightening facial', category: 'Skin', minutes: 60, price: 6000 },
  { id: 'manicure', name: 'Gel manicure', category: 'Nails', minutes: 45, price: 3000 },
  { id: 'nailart', name: 'Nail art', category: 'Nails', minutes: 60, price: 4500 },
  { id: 'bridal', name: 'Bridal trial makeup', category: 'Bridal', minutes: 90, price: 15000 },
  { id: 'beard', name: 'Beard trim', category: 'Barber', minutes: 20, price: 1500 },
  { id: 'menscut', name: "Men's haircut", category: 'Barber', minutes: 30, price: 2500 },
  { id: 'hairspa', name: 'Hair spa', category: 'Spa', minutes: 60, price: 6500 },
  { id: 'massage', name: 'Scalp massage', category: 'Spa', minutes: 15, price: 1200, addOn: true },
  { id: 'conditioning', name: 'Deep conditioning', category: 'Hair', minutes: 20, price: 2000, addOn: true },
];

export const stylists: Stylist[] = [
  { id: 'dilani', name: 'Dilani', role: 'Hair expert', categories: ['Hair', 'Bridal', 'Spa'] },
  { id: 'kasun', name: 'Kasun', role: 'Colour & barber', categories: ['Hair', 'Barber', 'Spa'] },
  { id: 'ruwani', name: 'Ruwani', role: 'Skin & nails', categories: ['Skin', 'Nails', 'Bridal', 'Spa'] },
];

export const salons: Salon[] = [
  {
    id: 'a', name: 'Sample Salon One', area: 'Colombo 07', tier: 'VIP', rating: 4.8, reviewCount: 320, km: 1.2,
    about: 'Sample description. Full-service salon for hair, colour, skin and bridal.',
    serviceIds: ['cut', 'colour', 'keratin', 'facial', 'bridal', 'hairspa', 'massage', 'conditioning'],
    stylistIds: ['dilani', 'kasun', 'ruwani'],
  },
  {
    id: 'b', name: 'Sample Salon Two', area: 'Nugegoda', tier: 'Premier', rating: 4.6, reviewCount: 184, km: 2.4,
    about: 'Sample description. Hair, nails and facials.',
    serviceIds: ['cut', 'colour', 'manicure', 'nailart', 'facial', 'conditioning', 'massage'],
    stylistIds: ['dilani', 'ruwani'],
  },
  {
    id: 'c', name: 'Sample Spa Three', area: 'Rajagiriya', tier: 'Premier', rating: 4.5, reviewCount: 97, km: 3.1,
    about: 'Sample description. Spa, skin care and makeup.',
    serviceIds: ['hairspa', 'facial', 'bridal', 'manicure', 'massage'],
    stylistIds: ['ruwani'],
  },
  {
    id: 'd', name: 'Sample Barber Four', area: 'Dehiwala', tier: 'Standard', rating: 4.4, reviewCount: 61, km: 4.0,
    about: 'Sample description. Barber and hair studio.',
    serviceIds: ['menscut', 'beard', 'cut', 'massage'],
    stylistIds: ['kasun'],
  },
];

const must = <T,>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`Unknown ${what}`);
  return value;
};
export const findSalon = (id: string | undefined) => salons.find((s) => s.id === id);
export const getSalon = (id: string) => must(findSalon(id), `salon ${id}`);
export const getService = (id: string) => must(services.find((s) => s.id === id), `service ${id}`);
export const stylistName = (id: string) => stylists.find((s) => s.id === id)?.name ?? 'Any stylist';

/** Stylists at a salon who can do every chosen service. */
export function stylistsFor(salon: Salon, serviceIds: string[]): Stylist[] {
  const needed = serviceIds.map((id) => getService(id).category);
  return stylists.filter((p) => salon.stylistIds.includes(p.id) && needed.every((c) => p.categories.includes(c)));
}
