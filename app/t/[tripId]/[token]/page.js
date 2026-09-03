import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { formatDateRange } from '@/lib/dates';
import { IntakeStep } from '@/app/components/IntakeStep';
import { ParticipantRow } from '@/app/components/ParticipantRow';
import { GuideView } from '@/app/components/GuideView';
import { WaitingRoom } from '@/app/components/WaitingRoom';
import { FunFacts } from '@/app/components/FunFacts';
import { fetchCityFacts } from '@/lib/facts';
import { TabBar } from '@/app/components/TabBar';

async function loadTripShell(tripId, token) {
  const { data: participant } = await supabase
    .from('participants')
    .select('*')
    .eq('trip_id', tripId)
    .eq('token', token)
    .single();
  if (!participant) return null;

  const { data: trip } = await supabase.from('trips').select('*').eq('id', tripId).single();
  if (!trip) return null;

  const { data: cities } = await supabase
    .from('trip_cities')
    .select('*')
    .eq('trip_id', tripId)
    .order('sort_order');

  if (participant.status === 'invited') {
    await supabase.from('participants').update({ status: 'opened' }).eq('id', participant.id);
  }

  return { participant, trip, cities: cities ?? [] };
}

export default async function TripShellPage({ params }) {
  const { tripId, token } = await params;
  const shell = await loadTripShell(tripId, token);
  if (!shell) notFound();

  const { participant, trip, cities } = shell;
  // Owner-only: this page is also reached via account-free guest links, which
  // must stay account-free — never show owner nav (History/Profile/etc) there.
  const isOwner = participant.is_owner;
  const currentTripHref = `/t/${tripId}/${token}`;

  if (trip.status === 'intake' && participant.status !== 'answered') {
    return (
      <>
        <main className={`min-h-screen bg-paper px-gutter py-stack flex flex-col items-center${isOwner ? ' pb-16' : ''}`}>
          <div className="w-full max-w-reading">
            <IntakeStep
              tripId={tripId}
              token={token}
              cities={cities.map((c) => c.name)}
              cityHints={cities}
              stepLabel={participant.is_owner ? undefined : `FOR ${participant.name?.toUpperCase()}`}
            />
          </div>
        </main>
        {isOwner && <TabBar currentTripHref={currentTripHref} />}
      </>
    );
  }

  if (trip.status !== 'ready') {
    const { data: allParticipants } = await supabase
      .from('participants')
      .select('*')
      .eq('trip_id', tripId);

    const stillWaitingOnPeople = allParticipants?.some((p) => p.status !== 'answered');
    const facts = stillWaitingOnPeople ? [] : await fetchCityFacts(cities.map((c) => c.name));

    return (
      <>
        <main className={`min-h-screen bg-paper px-gutter py-stack flex flex-col items-center${isOwner ? ' pb-16' : ''}`}>
          <WaitingRoom />
          <div className="w-full max-w-reading flex flex-col gap-stack">
            {stillWaitingOnPeople ? (
              <>
                <div>
                  <h1 className="font-editorial text-display text-ink">Waiting on the others</h1>
                  <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
                    Everyone needs to answer before we build the guide.
                  </p>
                </div>
                <div>
                  {allParticipants?.map((p) => (
                    <ParticipantRow key={p.id} participant={p} />
                  ))}
                </div>
              </>
            ) : (
              <div>
                <h1 className="font-editorial text-display text-ink">Building your guide</h1>
                <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
                  Reading places and writing your shortlist — this can take a minute or two.
                  This page will update on its own.
                </p>
                <div className="mt-stack">
                  <FunFacts facts={facts} />
                </div>
              </div>
            )}
          </div>
        </main>
        {isOwner && <TabBar currentTripHref={currentTripHref} />}
      </>
    );
  }

  const { data: recRows } = await supabase
    .from('trip_recommendations')
    .select('*, places(id, name)')
    .eq('trip_id', tripId)
    .order('rank');

  const { data: ratingRows } = recRows?.length
    ? await supabase
        .from('place_ratings_agg')
        .select('*')
        .in('place_id', recRows.map((r) => r.places?.id).filter(Boolean))
    : { data: [] };
  const ratingsByPlaceId = new Map((ratingRows ?? []).map((r) => [r.place_id, r]));

  const { data: exclusionRows } = await supabase
    .from('trip_exclusions')
    .select('trip_city_id')
    .eq('trip_id', tripId)
    .eq('restored', false);

  const recommendationsByCity = {};
  for (const r of recRows ?? []) {
    const key = r.trip_city_id;
    const rating = ratingsByPlaceId.get(r.places?.id);
    if (!recommendationsByCity[key]) recommendationsByCity[key] = [];
    recommendationsByCity[key].push({
      id: r.id,
      title: r.places?.name,
      description: r.personalised_blurb,
      attribution: r.attribution,
      ratingPct: rating?.rating_pct ?? null,
      ratingCount: rating?.rating_count ?? 0,
      saved: r.saved,
    });
  }

  const exclusionCounts = {};
  for (const e of exclusionRows ?? []) {
    exclusionCounts[e.trip_city_id] = (exclusionCounts[e.trip_city_id] ?? 0) + 1;
  }

  const cityTabs = cities.map((c) => ({
    id: c.id,
    name: c.name,
    dateLabel: formatDateRange(c.start_date, c.end_date),
  }));

  return (
    <>
      <main className={`min-h-screen bg-paper px-gutter py-stack flex flex-col items-center${isOwner ? ' pb-16' : ''}`}>
        <div className="w-full max-w-reading">
          <GuideView
            tripId={tripId}
            token={token}
            cities={cityTabs}
            recommendationsByCity={recommendationsByCity}
            exclusionCounts={exclusionCounts}
          />
        </div>
      </main>
      {isOwner && <TabBar currentTripHref={currentTripHref} />}
    </>
  );
}
