const purple = {
  primary: '#4B2A7B', dark: '#33195A', mid: '#54308A', ink: '#4B2A7B',
  accent: '#2EC4B6', accentLight: '#7FE0D6', accentText: '#0E7C74',
  muted: '#5E5670', onDark: '#D9CCEC', bg: '#FAF8FC', tint: '#F1EAF8', slot: '#E6DDF2', line: '#ECE6F3', border: '#E2DAEE', control: '#C3B8D3',
  white: '#FFFFFF', red: '#9A2A1C', redBg: '#F8E4E1', green: '#1F5A2E', greenBg: '#E6EEE6',
};
const pink: typeof purple = {
  ...purple,
  primary: '#D12E68', dark: '#8E1A47', mid: '#DB3F77', ink: '#3D1628',
  accent: '#FFB3CB', accentLight: '#FFD3E0', accentText: '#B3245A',
  muted: '#705763', onDark: '#FFE3EC', bg: '#FFF8FA', tint: '#FDE9F0', slot: '#FBDCE7', line: '#F7E4EB', border: '#F1D3DE', control: '#D7B3C0',
};

/** Set EXPO_PUBLIC_THEME=pink when building to get the pink version. */
export const isPink = process.env.EXPO_PUBLIC_THEME === 'pink';
export const c = isPink ? pink : purple;
export const shade = (opacity: number) => `rgba(${isPink ? '142,26,71' : '51,25,90'},${opacity})`;
export const f = { body: 'Inter_400Regular', medium: 'Inter_500Medium', semi: 'Inter_600SemiBold', bold: 'Inter_700Bold', serif: 'PlayfairDisplay_700Bold' };
export const shadow = { boxShadow: `0 10px 28px ${shade(0.07)}` };
export const MAX_WIDTH = 480;
