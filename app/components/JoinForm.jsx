'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';
import { postJson } from '@/lib/postJson';

export function JoinForm({ tripId, code }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { data, error: failure } = await postJson(`/api/trips/${tripId}/join`, { code, name });
    if (failure) {
      setError(failure);
      setLoading(false);
      return;
    }
    router.replace(`/t/${tripId}/${data.token}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput
        id="join-name"
        label="Your name"
        autoComplete="given-name"
        maxLength={40}
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={error}
      />
      <Button type="submit" loading={loading} loadingLabel="Joining…">
        I&apos;m in
      </Button>
    </form>
  );
}
