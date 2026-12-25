import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { mapLink } from '@/lib/mapLink';
import { Button } from '@/app/components/Button';
import { RuledOutList } from '@/app/components/RuledOutList';

export default async function RuledOutPage({ params, searchParams }) {
  const { tripId, token } = await params;
  const { city } = await searchParams;

  const { data: participant } = await supabase
    .from('participants')
    .select('id')
    .eq('trip_id', tripId)
    .eq('token', token)
    .single();
  if (!participant) notFound();

  let query = supabase
    .from('trip_exclusions')
    .select('*, places(name, google_place_id), trip_cities(name)')
    .eq('trip_id', tripId)
    .eq('restored', false);
  if (city) query = query.eq('trip_city_id', city);

  const { data: rows } = await query;
  const exclusions = (rows ?? []).map((r) => ({
    id: r.id,
    title: r.places?.name,
    mapUrl: mapLink(r.places, r.trip_cities?.name),
    reason: r.reason,
    kind: r.kind,
  }));

  return (
    <main className="min-h-screen bg-paper px-gutter py-stack flex flex-col items-center">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div>
          <h1 className="font-editorial text-display text-ink">Ruled out</h1>
          <p className="font-editorial text-body text-ink-2 max-w-measure mt-2" style={{ textWrap: 'pretty' }}>
            {exclusions.length} well-known places, and the reason each one lost. Disagree and put
            any of them back.
          </p>
        </div>

        <RuledOutList tripId={tripId} token={token} exclusions={exclusions} />

        <Link href={`/t/${tripId}/${token}`}>
          <Button variant="secondary">Back to the shortlist</Button>
        </Link>
      </div>
    </main>
  );
}
