// On-device accounts for the demo build. Replace this file with calls to the
// ERP's login API before launch: real sign-in must be checked by a server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const DEMO = { email: 'nimali@example.com', password: 'demo1234' };
export const MIN_PASSWORD = 8;

const web = Platform.OS === 'web';
const read = (k: string) => (web ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k));
const write = (k: string, v: string) => (web ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v));

const sha = (s: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, s);
export const cleanEmail = (email: string) => email.trim().toLowerCase();
export const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(email));
export const validMobile = (mobile: string) => /^(\+94|0)\d{9}$/.test(mobile.replace(/[\s-]/g, ''));

const accountId = async (email: string) => (await sha(cleanEmail(email))).slice(0, 32);

/** Returns the account id, or null if the email is already registered. */
export async function register(email: string, password: string): Promise<string | null> {
  const id = await accountId(email);
  if (cleanEmail(email) === DEMO.email || (await read(`account_${id}`))) return null;
  const salt = Crypto.randomUUID();
  await write(`account_${id}`, JSON.stringify({ salt, hash: await sha(salt + password) }));
  return id;
}

/** Returns the account id, or null if the email or password is wrong. */
export async function signIn(email: string, password: string): Promise<string | null> {
  const id = await accountId(email);
  if (cleanEmail(email) === DEMO.email) return password === DEMO.password ? id : null;
  const saved = await read(`account_${id}`);
  if (!saved) return null;
  const { salt, hash } = JSON.parse(saved) as { salt: string; hash: string };
  return (await sha(salt + password)) === hash ? id : null;
}
