'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';
import { GoogleSignInButton } from '@/app/components/GoogleSignInButton';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);

    if (result?.error) {
      setError("That email and password don't match.");
    } else {
      router.push('/trips/new');
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-gutter py-stack">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div>
          <h1 className="font-editorial text-title text-ink">Sign in</h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextInput
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextInput
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error || undefined}
          />
          <Button type="submit" loading={loading} loadingLabel="Signing in…">
            Sign in
          </Button>
        </form>

        <GoogleSignInButton onClick={() => signIn('google', { callbackUrl: '/trips/new' })} />

        <p className="font-ui text-meta text-ink-3">
          No account yet? <Link href="/register" className="text-ink">Create one</Link>
        </p>
      </div>
    </main>
  );
}
