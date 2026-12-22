import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthPage } from '@/components/AuthPage';
import { Button, Card, ErrorText, Field, Muted, T, TextLink } from '@/components/ui';
import { DEMO, validEmail } from '@/lib/auth';
import { useStore } from '@/lib/store';

export default function Login() {
  const { login, continueAsGuest, session } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  const leave = () => (session && router.canGoBack() ? router.back() : router.replace('/home'));

  async function submit() {
    const e = {
      email: validEmail(email) ? undefined : 'Enter a valid email address.',
      password: password ? undefined : 'Enter your password.',
    };
    setErrors(e);
    if (e.email || e.password) return;
    setBusy(true);
    try {
      if (await login(email, password)) leave();
      else setErrors({ form: 'That email and password don’t match an account on this device.' });
    } catch {
      setErrors({ form: 'Couldn’t log in. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthPage title="Welcome back" sub="Log in to book and manage your visits">
      <Field label="Email" value={email} onChangeText={setEmail} error={errors.email} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" />
      <Field label="Password" value={password} onChangeText={setPassword} error={errors.password} secure autoCapitalize="none" autoComplete="current-password" textContentType="password" onSubmitEditing={submit} returnKeyType="go" />
      <View style={{ alignItems: 'flex-end' }}><TextLink label="Forgot password?" onPress={() => setForgot(true)} /></View>
      {forgot && <Muted>Password reset by email isn’t available in this demo version. You can create a new account instead.</Muted>}
      {errors.form && <ErrorText>{errors.form}</ErrorText>}
      <Button label={busy ? 'Logging in…' : 'Log in'} onPress={submit} disabled={busy} />
      <Button kind="outline" label="Create an account" onPress={() => router.replace('/signup')} />
      {!session && (
        <View style={{ alignItems: 'center', paddingVertical: 6 }}>
          <TextLink label="Browse as a guest" onPress={async () => { await continueAsGuest(); router.replace('/home'); }} />
        </View>
      )}
      <Card style={{ padding: 14, gap: 6 }}>
        <T w="semi" size={13}>Demo account</T>
        <Muted>{DEMO.email} · {DEMO.password}</Muted>
        <TextLink label="Fill in demo details" onPress={() => { setEmail(DEMO.email); setPassword(DEMO.password); setErrors({}); }} />
      </Card>
    </AuthPage>
  );
}
