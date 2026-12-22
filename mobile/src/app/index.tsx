import { Redirect } from 'expo-router';
import { useStore } from '@/lib/store';
import { isPink } from '@/lib/theme';

export default function Index() {
  const { session } = useStore();
  return <Redirect href={session ? '/home' : isPink ? '/welcome' : '/login'} />;
}
