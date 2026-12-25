import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { formatDateRange } from '@/lib/dates';
import { tripPhase } from '@/lib/tripState';
import { Button } from '@/app/components/Button';
import { TripsList } from '@/app/components/TripsList';

function statusLabel(trip, ownerParticipant) {
  const phase = tripPhase(trip, trip.participants);
  if (phase === 'ready') return { text: 'Ready', tone: 'text-moss-fg' };
  if (phase === 'building') return { text: 'Building your guide…', tone: 'text-ochre-fg' };
  if (phase === 'agree') return { text: 'Everyone answered, your call', tone: 'text-ochre-fg' };
  if (ownerParticipant?.status === 'answered') return { text: 'Waiting on the group', tone: 'text-ochre-fg' };
  return { text: 'Needs your answers', tone: 'text-ink-3' };
}

function cityLabel(cities) {
  const names = cities.map((c) => c.name);
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export default async function TripsHistoryPage() {
  const session = await getServerSession(authOptions);

  const { data: trips } = await supabase
    .from('trips')
    .select('*, trip_cities(*), participants(*)')
    .eq('owner_id', session.user.id)
    .order('created_at', { ascending: false });

  const shaped = (trips ?? []).map((trip) => {
    const cities = [...(trip.trip_cities ?? [])].sort((a, b) => a.sort_order - b.sort_order);
    const ownerParticipant = trip.participants?.find((p) => p.is_owner);
    const status = statusLabel(trip, ownerParticipant);
    return {
      id: trip.id,
      href: ownerParticipant ? `/t/${trip.id}/${ownerParticipant.token}` : null,
      cityLabel: cityLabel(cities),
      dateLabel: cities[0] ? formatDateRange(cities[0].start_date, cities[0].end_date) : '',
      statusText: status.text,
      statusTone: status.tone,
    };
  });

  return (
    <main className="min-h-screen bg-paper px-gutter py-stack flex flex-col items-center">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-display text-ink">Your trips</h1>
            <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
              Every trip you&apos;ve started, in progress or done.
            </p>
          </div>
          <Link href="/trips/new">
            <Button variant="primary">New trip</Button>
          </Link>
        </div>

        <TripsList trips={shaped} />
      </div>
    </main>
  );
}
