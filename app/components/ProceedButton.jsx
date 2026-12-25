'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/Button';
import { postJson } from '@/lib/postJson';

export function ProceedButton({ tripId, token, answeredCount }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setError('');
    setLoading(true);
    const { error: failure } = await postJson(`/api/trips/${tripId}/proceed`, { token });
    if (failure) {
      setError(failure);
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2 items-start">
      <Button variant="secondary" onClick={handleClick} loading={loading} loadingLabel="Moving on…">
        {answeredCount === 1 ? 'Build it with just my answers' : `Go with the ${answeredCount} who answered`}
      </Button>
      <p className="font-ui text-meta text-ink-3">Nobody else can add answers after this.</p>
      {error && <p className="font-ui text-meta text-clay-fg">{error}</p>}
    </div>
  );
}
