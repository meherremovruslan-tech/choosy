import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { initialsFor } from '@/lib/initials';
import { isValidInvite, joinCookieName } from '@/lib/invite';
import { tripPhase } from '@/lib/tripState';

const FULL = 'This trip is already full. Ask whoever invited you.';

export async function POST(req, { params }) {
  const { id: tripId } = await params;
  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : '';

  if (!isValidInvite(tripId, body.code)) {
    return NextResponse.json({ error: 'That link is no longer valid.' }, { status: 404 });
  }
  if (!name) {
    return NextResponse.json({ error: 'Add your name so the others know who you are.' }, { status: 400 });
  }

  const { data: trip } = await supabase
    .from('trips')
    .select('*, participants(*)')
    .eq('id', tripId)
    .single();
  if (!trip) {
    return NextResponse.json({ error: 'That link is no longer valid.' }, { status: 404 });
  }
  if (tripPhase(trip, trip.participants) !== 'intake') {
    return NextResponse.json({ error: 'The group already moved on without more answers.' }, { status: 409 });
  }
  if (trip.participants.length >= trip.planned_travelers) {
    return NextResponse.json({ error: FULL }, { status: 409 });
  }
  if (trip.participants.some((p) => p.name?.toLowerCase() === name.toLowerCase())) {
    return NextResponse.json(
      { error: `There's already a ${name} on this trip. Add an initial so we can tell you apart.` },
      { status: 409 }
    );
  }

  const { data: joined, error } = await supabase
    .from('participants')
    .insert({ trip_id: tripId, name, initials: initialsFor(name), status: 'opened' })
    .select('id, token')
    .single();
  if (error) {
    console.error('join trip error:', error.message);
    return NextResponse.json({ error: 'Could not add you to the trip.' }, { status: 500 });
  }

  // Two people can take the last spot at once — whoever landed later gives it back.
  const { data: everyone } = await supabase
    .from('participants')
    .select('id')
    .eq('trip_id', tripId)
    .order('created_at')
    .order('id');
  if (everyone && everyone.findIndex((p) => p.id === joined.id) >= trip.planned_travelers) {
    await supabase.from('participants').delete().eq('id', joined.id);
    return NextResponse.json({ error: FULL }, { status: 409 });
  }

  const res = NextResponse.json({ token: joined.token });
  res.cookies.set(joinCookieName(tripId), joined.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: `/join/${tripId}`,
    maxAge: 60 * 60 * 24 * 180,
  });
  return res;
}
