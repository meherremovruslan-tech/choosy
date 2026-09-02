import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to manage your trips.' }, { status: 401 });
  }

  const { id: tripId } = await params;

  const { data: trip, error: fetchError } = await supabase
    .from('trips')
    .select('owner_id')
    .eq('id', tripId)
    .single();
  if (fetchError || !trip) {
    return NextResponse.json({ error: 'Trip not found.' }, { status: 404 });
  }
  if (trip.owner_id !== session.user.id) {
    return NextResponse.json({ error: "That's not your trip." }, { status: 403 });
  }

  // Cascades to trip_cities, participants, trip_recommendations, and
  // trip_exclusions via the FKs' `on delete cascade`.
  const { error } = await supabase.from('trips').delete().eq('id', tripId);
  if (error) {
    console.error('delete trip error:', error.message);
    return NextResponse.json({ error: 'Could not delete the trip.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
