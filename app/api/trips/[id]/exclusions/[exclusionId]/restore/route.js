import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/** "Put it back" — always reversible: moves the item into the shortlist. */
export async function POST(req, { params }) {
  const { id: tripId, exclusionId } = await params;
  const { token } = await req.json();

  const { data: participant } = await supabase
    .from('participants')
    .select('id')
    .eq('trip_id', tripId)
    .eq('token', token)
    .single();
  if (!participant) {
    return NextResponse.json({ error: 'That link is no longer valid.' }, { status: 404 });
  }

  const { data: exclusion } = await supabase
    .from('trip_exclusions')
    .select('*')
    .eq('id', exclusionId)
    .eq('trip_id', tripId)
    .single();
  if (!exclusion) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  const { count } = await supabase
    .from('trip_recommendations')
    .select('*', { count: 'exact', head: true })
    .eq('trip_city_id', exclusion.trip_city_id);

  const { error: insertError } = await supabase.from('trip_recommendations').upsert(
    {
      trip_id: tripId,
      trip_city_id: exclusion.trip_city_id,
      place_id: exclusion.place_id,
      personalised_blurb: 'Put back after being ruled out — you decided otherwise.',
      attribution: null,
      rank: count ?? 999,
    },
    { onConflict: 'trip_city_id,place_id' }
  );
  if (insertError) {
    console.error('restore insert error:', insertError.message);
    return NextResponse.json({ error: 'Could not put it back.' }, { status: 500 });
  }

  await supabase.from('trip_exclusions').update({ restored: true }).eq('id', exclusionId);

  return NextResponse.json({ ok: true });
}
