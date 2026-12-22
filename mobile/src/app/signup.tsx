import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthPage } from '@/components/AuthPage';
import { Button, ErrorText, Field, Muted, TextLink } from '@/components/ui';
import { MIN_PASSWORD, validEmail, validMobile } from '@/lib/auth';
import { useStore } from '@/lib/store';

type Form = { name: string; mobile: string; email: string; password: string };

export default function SignUp() {
  const { signUp, session } = useStore();
  const [form, setForm] = useState<Form>({ name: '', mobile: '', email: '', password: '' });
  const [errors, setErrors] = useState<Partial<Form> & { form?: string }>({});
  const [busy, setBusy] = useState(false);
  const bind = (key: keyof Form) => ({ value: form[key], error: errors[key], onChangeText: (v: string) => setForm((x) => ({ ...x, [key]: v })) });

  async function submit() {
    const e: Partial<Form> = {};
    if (!form.name.trim()) e.name = 'Enter your name.';
    if (!validMobile(form.mobile)) e.mobile = 'Enter a Sri Lankan number, like 077 123 4567.';
    if (!validEmail(form.email)) e.email = 'Enter a valid email address.';
    if (form.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`;
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      if (await signUp(form.name, form.mobile, form.email, form.password)) {
        if (session && router.canGoBack()) router.back();
        else router.replace('/home');
      } else setErrors({ email: 'This email already has an account. Log in instead.' });
    } catch {
      setErrors({ form: 'Couldn’t create your account. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthPage title="Create your account" sub="Book salons, save favourites and earn points">
      <Field label="Full name" {...bind('name')} autoComplete="name" textContentType="name" />
      <Field label="Mobile number" {...bind('mobile')} placeholder="077 123 4567" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
      <Field label="Email" {...bind('email')} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" />
      <Field label="Password" {...bind('password')} secure autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" onSubmitEditing={submit} />
      <Muted>At least {MIN_PASSWORD} characters. In this demo version your account is kept on this device only.</Muted>
      {errors.form && <ErrorText>{errors.form}</ErrorText>}
      <Button label={busy ? 'Creating account…' : 'Create account'} onPress={submit} disabled={busy} />
      <View style={{ alignItems: 'center', paddingVertical: 6 }}><TextLink label="I already have an account" onPress={() => router.replace('/login')} /></View>
    </AuthPage>
  );
}
