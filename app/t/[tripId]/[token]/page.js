import { headers } from 'next/headers';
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
import { InviteCard } from '@/app/components/InviteCard';
import { ProceedButton } from '@/app/components/ProceedButton';
import { AgreementView } from '@/app/components/AgreementView';
import { answersFrom, compareAnswers, joinNames } from '@/lib/agreement';
import { invitePath } from '@/lib/invite';
import { mapLink } from '@/lib/mapLink';
import { tripPhase } from '@/lib/tripState';

async function requestOrigin() {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto')?.split(',')[0] ?? 'http';
  return `${proto}://${host}`;
}

function Shell({ isOwner, currentTripHref, children }) {
  return (
    <>
      <main
        className={`min-h-screen bg-paper px-gutter py-stack flex flex-col items-center${isOwner ? ' pb-24' : ''}`}
      >
        <div className="w-full max-w-reading">{children}</div>
      </main>
      {isOwner && <TabBar currentTripHref={currentTripHref} />}
    </>
  );
}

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

  const { data: allParticipants } = await supabase
    .from('participants')
    .select('*, participant_prefs(*)')
    .eq('trip_id', tripId)
    .order('created_at');
  const participants = allParticipants ?? [];
  const ownerName = participants.find((p) => p.is_owner)?.name ?? 'The organiser';
  const phase = tripPhase(trip, participants);

  if (phase === 'intake' && participant.status !== 'answered') {
    return (
      <Shell isOwner={isOwner} currentTripHref={currentTripHref}>
        <IntakeStep
          tripId={tripId}
          token={token}
          cities={cities.map((c) => c.name)}
          cityHints={cities}
          stepLabel={isOwner ? undefined : `FOR ${participant.name?.toUpperCase()}`}
          submitLabel={
            !isOwner ? 'Send my answers' : trip.planned_travelers > 1 ? 'Next · invite the others' : 'Build my guide'
          }
        />
      </Shell>
    );
  }

  if (phase === 'intake') {
    const answeredCount = participants.filter((p) => p.status === 'answered').length;
    const openSpots = Math.max(0, trip.planned_travelers - participants.length);

    return (
      <Shell isOwner={isOwner} currentTripHref={currentTripHref}>
        <WaitingRoom />
        <div className="flex flex-col gap-stack">
          <div>
            <h1 className="font-editorial text-display text-ink">
              {isOwner && openSpots > 0 ? 'Bring the others in' : 'Waiting on the others'}
            </h1>
            <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
              {answeredCount} of {trip.planned_travelers} have answered. Once everyone has,
              you&apos;ll see where you agree and where you don&apos;t.
            </p>
          </div>
          {isOwner && openSpots > 0 && (
            <InviteCard
              url={`${await requestOrigin()}${invitePath(tripId)}`}
              destination={joinNames(cities.map((c) => c.name))}
              openSpots={openSpots}
            />
          )}
          <div>
            {participants.map((p) => (
              <ParticipantRow
                key={p.id}
                participant={{
                  name: p.name,
                  initials: p.initials,
                  status: p.status,
                  subline: p.status === 'answered' ? undefined : 'Joined, not finished',
                }}
              />
            ))}
          </div>
          {isOwner && <ProceedButton tripId={tripId} token={token} answeredCount={answeredCount} />}
        </div>
      </Shell>
    );
  }

  if (phase === 'agree') {
    return (
      <Shell isOwner={isOwner} currentTripHref={currentTripHref}>
        <WaitingRoom />
        <AgreementView
          tripId={tripId}
          token={token}
          isOwner={isOwner}
          ownerName={ownerName}
          agreement={compareAnswers(answersFrom(participants))}
        />
      </Shell>
    );
  }

  if (phase === 'building') {
    const facts = await fetchCityFacts(cities.map((c) => c.name));

    return (
      <Shell isOwner={isOwner} currentTripHref={currentTripHref}>
        <WaitingRoom />
        <h1 className="font-editorial text-display text-ink">Building your guide</h1>
        <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
          Reading places and writing your shortlist — this can take a minute or two. This page
          will update on its own.
        </p>
        <div className="mt-stack">
          <FunFacts facts={facts} />
        </div>
      </Shell>
    );
  }

  const { data: recRows } = await supabase
    .from('trip_recommendations')
    .select('*, places(id, name, google_place_id)')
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

  const cityNames = new Map(cities.map((c) => [c.id, c.name]));
  const recommendationsByCity = {};
  for (const r of recRows ?? []) {
    const key = r.trip_city_id;
    const rating = ratingsByPlaceId.get(r.places?.id);
    if (!recommendationsByCity[key]) recommendationsByCity[key] = [];
    recommendationsByCity[key].push({
      id: r.id,
      title: r.places?.name,
      mapUrl: mapLink(r.places, cityNames.get(r.trip_city_id)),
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
    <Shell isOwner={isOwner} currentTripHref={currentTripHref}>
      <GuideView
        tripId={tripId}
        token={token}
        cities={cityTabs}
        recommendationsByCity={recommendationsByCity}
        exclusionCounts={exclusionCounts}
        hasTabBar={isOwner}
      />
    </Shell>
  );
}
