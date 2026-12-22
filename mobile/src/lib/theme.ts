const purple = {
  primary: '#4B2A7B', dark: '#33195A', mid: '#54308A', ink: '#4B2A7B',
  accent: '#2EC4B6', accentLight: '#7FE0D6', accentText: '#0E7C74', pick: '#2EC4B6', onPick: '#4B2A7B',
  muted: '#5E5670', onDark: '#D9CCEC', bg: '#FAF8FC', tint: '#F1EAF8', slot: '#E6DDF2', line: '#ECE6F3', border: '#E2DAEE', control: '#C3B8D3',
  white: '#FFFFFF', red: '#9A2A1C', redBg: '#F8E4E1', green: '#1F5A2E', greenBg: '#E6EEE6',
};
const pink: typeof purple = {
  ...purple,
  primary: '#DA757A', dark: '#C85F65', mid: '#E08388', ink: '#1E1A1A',
  accent: '#FFFFFF', accentLight: '#FFFFFF', accentText: '#BE4C53', pick: '#DA757A', onPick: '#FFFFFF',
  muted: '#6B6363', onDark: '#FFF1F1', bg: '#FFF8F8', tint: '#FBEBEA', slot: '#F0C2C6', line: '#F6E9E8', border: '#F0DEDD', control: '#D3BDBC',
};

/** Pink is the app's design. Set EXPO_PUBLIC_THEME=purple when building to get the earlier purple version. */
export const isPink = process.env.EXPO_PUBLIC_THEME !== 'purple';
export const c = isPink ? pink : purple;
export const shade = (opacity: number) => `rgba(${isPink ? '120,50,54' : '51,25,90'},${opacity})`;
export const f = isPink
  ? { body: 'Rubik_400Regular', medium: 'Rubik_500Medium', semi: 'Rubik_500Medium', bold: 'Rubik_600SemiBold', serif: 'Poppins_500Medium' }
  : { body: 'Inter_400Regular', medium: 'Inter_500Medium', semi: 'Inter_600SemiBold', bold: 'Inter_700Bold', serif: 'PlayfairDisplay_700Bold' };
export const shadow = { boxShadow: `0 10px 28px ${shade(0.07)}` };
export const MAX_WIDTH = 480;
/** Screens whose top is coloured, so the phone's clock and battery must be white. */
export const lightStatus = (path: string) =>
  isPink ? path !== '/' && path !== '/home' && !path.startsWith('/salon/') : path === '/login' || path === '/signup';
