'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Invisible — just re-fetches the (server-rendered) trip page on an
 * interval so the screen advances on its own once the trip flips to
 * 'ready', instead of requiring a manual refresh.
 */
export function WaitingRoom({ intervalMs = 4000 }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
