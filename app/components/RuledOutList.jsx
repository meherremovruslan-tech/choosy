'use client';

import { useState } from 'react';
import { RecommendationRow } from '@/app/components/RecommendationRow';

export function RuledOutList({ tripId, token, exclusions }) {
  const [items, setItems] = useState(exclusions);
  const [pendingId, setPendingId] = useState(null);

  async function putBack(exclusionId) {
    setPendingId(exclusionId);
    const res = await fetch(`/api/trips/${tripId}/exclusions/${exclusionId}/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (res.ok) {
      setItems((current) => current.filter((e) => e.id !== exclusionId));
    }
    setPendingId(null);
  }

  if (!items.length) {
    return <p className="font-ui text-meta text-ink-3">Everything&apos;s been put back.</p>;
  }

  return (
    <div>
      {items.map((e) => (
        <RecommendationRow
          key={e.id}
          rec={{
            title: e.title,
            mapUrl: e.mapUrl,
            reason: e.kind === 'hard-rule' ? `Hard rule — ${e.reason}` : e.reason,
          }}
          ruledOut
          onPutBack={pendingId === e.id ? undefined : () => putBack(e.id)}
        />
      ))}
    </div>
  );
}
