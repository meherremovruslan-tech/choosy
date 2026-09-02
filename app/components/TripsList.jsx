'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trash2, X, Compass } from 'lucide-react';
import { Button } from '@/app/components/Button';
import { EmptyState } from '@/app/components/EmptyState';

export function TripsList({ trips }) {
  const [items, setItems] = useState(trips);
  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function handleDelete(tripId) {
    setDeletingId(tripId);
    const res = await fetch(`/api/trips/${tripId}`, { method: 'DELETE' }).catch(() => null);
    setDeletingId(null);
    setConfirmingId(null);
    if (res?.ok) {
      setItems((current) => current.filter((t) => t.id !== tripId));
    }
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={Compass}
        heading="No trips yet"
        action={
          <Link href="/trips/new">
            <Button variant="secondary">Start a trip</Button>
          </Link>
        }
      >
        Pick a city, pick some dates, and we&apos;ll take it from there.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col">
      {items.map((trip) => (
        <div key={trip.id} className="border-b border-rule py-4 flex items-center justify-between gap-3">
          {trip.href ? (
            <Link href={trip.href} className="no-underline flex-1 min-w-0">
              <TripSummary trip={trip} />
            </Link>
          ) : (
            <div className="flex-1 min-w-0">
              <TripSummary trip={trip} />
            </div>
          )}

          {confirmingId === trip.id ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDelete(trip.id)}
                disabled={deletingId === trip.id}
                className="min-h-tap px-2.5 rounded-md bg-clay-bg text-clay-fg border border-clay-border font-ui text-meta font-medium"
              >
                {deletingId === trip.id ? 'Deleting…' : 'Delete for good?'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingId(null)}
                aria-label="Cancel"
                className="h-9 w-9 rounded-md flex items-center justify-center text-ink-3 hover:text-ink"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingId(trip.id)}
              aria-label={`Delete ${trip.cityLabel}`}
              className="h-9 w-9 rounded-md flex items-center justify-center text-ink-3 hover:text-clay-fg shrink-0"
            >
              <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function TripSummary({ trip }) {
  return (
    <>
      <p className="font-editorial text-rec text-ink truncate">{trip.cityLabel}</p>
      <p className="font-ui text-meta text-ink-3 mt-0.5">
        {trip.dateLabel}
        {trip.dateLabel ? ' · ' : ''}
        <span className={trip.statusTone}>{trip.statusText}</span>
      </p>
    </>
  );
}
