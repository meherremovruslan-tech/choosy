import { NextResponse, after } from 'next/server';
import { supabase } from '@/lib/supabase';
import { buildGuidesForTrip } from '@/lib/guide';
import { answersFrom, compareAnswers, resolveDecisions } from '@/lib/agreement';

/** Owner only: settle every clash, then build the guide around the choices. */
export async function POST(req, { params }) {
  const { id: tripId } = await params;
  const { token, choices } = await req.json().catch(() => ({}));

  const { data: trip } = await supabase
    .from('trips')
    .select('*, participants(*, participant_prefs(*))')
    .eq('id', tripId)
    .single();
  if (!trip?.participants.some((p) => p.is_owner && p.token === token)) {
    return NextResponse.json({ error: 'Only the person who started the trip can do that.' }, { status: 403 });
  }
  if (trip.status !== 'agree') {
    return NextResponse.json({ error: 'There is nothing to settle right now.' }, { status: 409 });
  }

  const { clashes } = compareAnswers(answersFrom(trip.participants));
  const decisions = resolveDecisions(clashes, choices);
  if (!decisions) {
    return NextResponse.json({ error: 'Settle every clash first.' }, { status: 400 });
  }

  // Only the first request gets to start a build.
  const { data: claimed, error } = await supabase
    .from('trips')
    .update({ group_decisions: decisions })
    .eq('id', tripId)
    .eq('status', 'agree')
    .is('group_decisions', null)
    .select('id');
  if (error) {
    console.error('decide error:', error.message);
    return NextResponse.json({ error: 'Could not save your choices.' }, { status: 500 });
  }

  if (claimed.length) {
    after(async () => {
      try {
        await buildGuidesForTrip(tripId);
      } catch (err) {
        console.error('buildGuidesForTrip failed:', err.message);
        // Hand the screen back so the owner can try again.
        await supabase.from('trips').update({ group_decisions: null }).eq('id', tripId);
      }
    });
  }

  return NextResponse.json({ ok: true });
}
