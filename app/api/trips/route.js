import { NextResponse, after } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { initialsFor } from '@/lib/initials';
import { generateSeasonalHints } from '@/lib/claude';
import { ensureCityFacts } from '@/lib/facts';

export const maxDuration = 30;

// A day of slack absorbs timezone skew between the server and a traveller
// picking "today" in their own timezone — it still blocks real past dates.
function isPastDate(dateStr) {
  if (!dateStr) return false;
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return dateStr < cutoff;
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to start a trip.' }, { status: 401 });
  }

  const { ownerName, cities, plannedTravelers } = await req.json();

  const cleanCities = Array.isArray(cities)
    ? cities
        .map((c) => ({
          name: c?.name?.trim() ?? '',
          startDate: c?.startDate || null,
          endDate: c?.endDate || null,
        }))
        .filter((c) => c.name)
    : [];

  if (!ownerName?.trim() || !cleanCities.length || !plannedTravelers) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }

  if (cleanCities.some((c) => isPastDate(c.startDate) || isPastDate(c.endDate))) {
    return NextResponse.json({ error: "Dates can't be in the past." }, { status: 400 });
  }

  if (cleanCities.some((c) => c.startDate && c.endDate && c.endDate < c.startDate)) {
    return NextResponse.json({ error: "Leaving date can't be before arriving." }, { status: 400 });
  }

  // Runs alongside trip creation, not before it — a slow or failed hint
  // must never hold up or break making the trip.
  const [{ data: trip, error: tripError }, hints] = await Promise.all([
    supabase
      .from('trips')
      .insert({
        owner_id: session.user.id,
        planned_travelers: Math.min(6, Math.max(1, plannedTravelers)),
      })
      .select('id')
      .single(),
    generateSeasonalHints(cleanCities).catch((err) => {
      console.error('generateSeasonalHints error:', err.message);
      return [];
    }),
  ]);
  if (tripError) {
    console.error('create trip error:', tripError.message);
    return NextResponse.json({ error: 'Could not create the trip.' }, { status: 500 });
  }

  const hintByName = new Map(hints.map((h) => [h.name, h.hint]));

  const { error: citiesError } = await supabase.from('trip_cities').insert(
    cleanCities.map((c, i) => ({
      trip_id: trip.id,
      name: c.name,
      start_date: c.startDate,
      end_date: c.endDate,
      sort_order: i,
      season_hint: hintByName.get(c.name) || null,
    }))
  );
  if (citiesError) {
    console.error('create trip_cities error:', citiesError.message);
    return NextResponse.json({ error: 'Could not create the trip.' }, { status: 500 });
  }

  // Fire-and-forget: facts only need to be ready by the time this trip
  // reaches the "building your guide" wait, which is well after this
  // response — never worth holding up trip creation for.
  after(() => ensureCityFacts(cleanCities));

  const { data: participant, error: participantError } = await supabase
    .from('participants')
    .insert({
      trip_id: trip.id,
      name: ownerName.trim(),
      initials: initialsFor(ownerName),
      is_owner: true,
      status: 'invited',
    })
    .select('token')
    .single();
  if (participantError) {
    console.error('create owner participant error:', participantError.message);
    return NextResponse.json({ error: 'Could not create the trip.' }, { status: 500 });
  }

  return NextResponse.json({ tripId: trip.id, token: participant.token });
}
