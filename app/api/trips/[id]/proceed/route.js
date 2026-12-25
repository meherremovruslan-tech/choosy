import { NextResponse, after } from 'next/server';
import { supabase } from '@/lib/supabase';
import { buildGuidesForTrip } from '@/lib/guide';
import { tripPhase } from '@/lib/tripState';

/** Owner only: stop waiting and carry on with whoever has answered. */
export async function POST(req, { params }) {
  const { id: tripId } = await params;
  const { token } = await req.json().catch(() => ({}));

  const { data: trip } = await supabase
    .from('trips')
    .select('*, participants(*)')
    .eq('id', tripId)
    .single();
  const owner = trip?.participants.find((p) => p.is_owner && p.token === token);
  if (!owner) {
    return NextResponse.json({ error: 'Only the person who started the trip can do that.' }, { status: 403 });
  }
  if (tripPhase(trip, trip.participants) !== 'intake') {
    return NextResponse.json({ ok: true }); // already moved on, e.g. a double tap
  }
  if (owner.status !== 'answered') {
    return NextResponse.json({ error: 'Add your own answers first.' }, { status: 409 });
  }

  const answered = trip.participants.filter((p) => p.status === 'answered').length;
  const patch = answered === 1 ? { planned_travelers: 1 } : { status: 'agree' };

  // The filters make this a claim: a second request changes nothing.
  const { data: claimed, error } = await supabase
    .from('trips')
    .update(patch)
    .eq('id', tripId)
    .eq('status', 'intake')
    .gt('planned_travelers', 1)
    .select('id');
  if (error) {
    console.error('proceed error:', error.message);
    return NextResponse.json({ error: 'Could not move the trip on.' }, { status: 500 });
  }

  if (answered === 1 && claimed.length) {
    after(async () => {
      try {
        await buildGuidesForTrip(tripId);
      } catch (err) {
        console.error('buildGuidesForTrip failed:', err.message);
        await supabase
          .from('trips')
          .update({ planned_travelers: trip.planned_travelers })
          .eq('id', tripId);
      }
    });
  }

  return NextResponse.json({ ok: true });
}
