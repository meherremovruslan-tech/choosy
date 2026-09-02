'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';
import { GoogleSignInButton } from '@/app/components/GoogleSignInButton';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not create the account.');
      setLoading(false);
      return;
    }

    const result = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (result?.error) {
      setError('Account created — sign in from the login page.');
    } else {
      router.push('/trips/new');
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-gutter py-stack">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div>
          <h1 className="font-editorial text-title text-ink">Create an account</h1>
          <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
            You need an account to start a trip. People you invite don&apos;t —
            they just get a link.
          </p>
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
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error || undefined}
          />
          <Button type="submit" loading={loading} loadingLabel="Creating account…">
            Create account
          </Button>
        </form>

        <GoogleSignInButton onClick={() => signIn('google', { callbackUrl: '/trips/new' })} />

        <p className="font-ui text-meta text-ink-3">
          Already have an account? <Link href="/login" className="text-ink">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
