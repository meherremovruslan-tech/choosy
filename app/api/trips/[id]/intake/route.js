import { NextResponse, after } from 'next/server';
import { supabase } from '@/lib/supabase';
import { buildGuidesForTrip } from '@/lib/guide';

export async function POST(req, { params }) {
  const { id: tripId } = await params;
  const { token, vibes, budget, notes } = await req.json();

  if (!token || !Array.isArray(vibes) || !vibes.length) {
    return NextResponse.json({ error: 'Pick at least one vibe.' }, { status: 400 });
  }

  const { data: participant, error: participantError } = await supabase
    .from('participants')
    .select('id')
    .eq('trip_id', tripId)
    .eq('token', token)
    .single();
  if (participantError || !participant) {
    return NextResponse.json({ error: 'That link is no longer valid.' }, { status: 404 });
  }

  const { error: prefsError } = await supabase.from('participant_prefs').upsert({
    participant_id: participant.id,
    vibes,
    budget: budget || null,
    notes: notes || null,
    submitted_at: new Date().toISOString(),
  });
  if (prefsError) {
    console.error('intake prefs error:', prefsError.message);
    return NextResponse.json({ error: 'Could not save your answers.' }, { status: 500 });
  }

  await supabase.from('participants').update({ status: 'answered' }).eq('id', participant.id);

  const { data: allParticipants } = await supabase
    .from('participants')
    .select('status')
    .eq('trip_id', tripId);
  const everyoneAnswered = allParticipants.every((p) => p.status === 'answered');

  if (!everyoneAnswered) {
    return NextResponse.json({ status: 'intake' });
  }

  if (allParticipants.length === 1) {
    // Solo trips skip the Agree/Clash screen entirely. Guide generation
    // (two Claude calls per city) easily runs past a minute, far too long
    // to hold the connection open — it runs after the response is sent,
    // and the client polls the trip page until status flips to 'ready'.
    after(async () => {
      try {
        await buildGuidesForTrip(tripId);
      } catch (err) {
        console.error('buildGuidesForTrip failed:', err.message);
      }
    });
    return NextResponse.json({ status: 'building' });
  }

  await supabase.from('trips').update({ status: 'agree' }).eq('id', tripId);
  return NextResponse.json({ status: 'agree' });
}
