import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { initialsFor } from '@/lib/initials';

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to start a trip.' }, { status: 401 });
  }

  const { ownerName, cityName, startDate, endDate, plannedTravelers } = await req.json();

  if (!ownerName?.trim() || !cityName?.trim() || !plannedTravelers) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .insert({
      owner_id: session.user.id,
      planned_travelers: Math.min(6, Math.max(1, plannedTravelers)),
    })
    .select('id')
    .single();
  if (tripError) {
    console.error('create trip error:', tripError.message);
    return NextResponse.json({ error: 'Could not create the trip.' }, { status: 500 });
  }

  const { error: cityError } = await supabase.from('trip_cities').insert({
    trip_id: trip.id,
    name: cityName.trim(),
    start_date: startDate || null,
    end_date: endDate || null,
    sort_order: 0,
  });
  if (cityError) {
    console.error('create trip_city error:', cityError.message);
    return NextResponse.json({ error: 'Could not create the trip.' }, { status: 500 });
  }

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
