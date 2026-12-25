import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { isValidInvite, joinCookieName } from '@/lib/invite';
import { joinNames } from '@/lib/agreement';
import { tripPhase } from '@/lib/tripState';
import { JoinForm } from '@/app/components/JoinForm';

async function loadInvite(params) {
  const { tripId, code } = await params;
  if (!isValidInvite(tripId, code)) return null;

  const { data: trip } = await supabase
    .from('trips')
    .select('*, trip_cities(*), participants(*)')
    .eq('id', tripId)
    .single();
  if (!trip) return null;

  const cities = [...trip.trip_cities].sort((a, b) => a.sort_order - b.sort_order);
  return {
    trip,
    code,
    destination: joinNames(cities.map((c) => c.name)),
    owner: trip.participants.find((p) => p.is_owner),
  };
}

// This is what the link preview shows in a group chat.
export async function generateMetadata({ params }) {
  const invite = await loadInvite(params);
  if (!invite) return {};
  const title = `${invite.owner?.name ?? 'A friend'} wants you in on ${invite.destination}`;
  const description = "Say what you're into. It takes a minute, no account needed.";
  return { title, description, openGraph: { title, description }, robots: { index: false } };
}

export default async function JoinPage({ params }) {
  const invite = await loadInvite(params);
  if (!invite) notFound();
  const { trip, code, destination, owner } = invite;

  const session = await getServerSession(authOptions);
  if (owner && session?.user?.id === trip.owner_id) redirect(`/t/${trip.id}/${owner.token}`);

  const joinedToken = (await cookies()).get(joinCookieName(trip.id))?.value;
  if (joinedToken && trip.participants.some((p) => p.token === joinedToken)) {
    redirect(`/t/${trip.id}/${joinedToken}`);
  }

  const closed = tripPhase(trip, trip.participants) !== 'intake';
  const full = trip.participants.length >= trip.planned_travelers;
  const ownerName = owner?.name ?? 'whoever invited you';

  return (
    <main className="min-h-screen bg-paper px-gutter py-stack flex flex-col items-center">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div>
          <h1 className="font-editorial text-display text-ink">{destination}</h1>
          <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
            {closed
              ? `The group has already moved on to the guide. Ask ${ownerName} to show you.`
              : full
                ? `Everyone ${ownerName} was expecting has already joined.`
                : `${ownerName} is putting this trip together and wants to know what you're into. It takes a minute, no account needed.`}
          </p>
        </div>
        {!closed && !full && <JoinForm tripId={trip.id} code={code} />}
      </div>
    </main>
  );
}
