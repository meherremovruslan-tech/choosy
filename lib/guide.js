import 'server-only';
import { supabase } from './supabase';
import { generatePlaces, generateGuide, normaliseCityKey } from './claude';

const MIN_POOL_SIZE = 20;

async function fetchPoolWithRatings(cityKey) {
  const { data: places, error } = await supabase.from('places').select('*').eq('city_key', cityKey);
  if (error) throw new Error(`fetchPoolWithRatings: ${error.message}`);
  if (!places.length) return [];

  const { data: ratings } = await supabase
    .from('place_ratings_agg')
    .select('*')
    .in(
      'place_id',
      places.map((p) => p.id)
    );
  const ratingsById = new Map((ratings ?? []).map((r) => [r.place_id, r]));

  return places.map((p) => ({
    ...p,
    rating_pct: ratingsById.get(p.id)?.rating_pct ?? null,
    rating_count: ratingsById.get(p.id)?.rating_count ?? 0,
  }));
}

/** Seed a city's place pool the first time it's needed; reuse it after that. */
async function ensurePlacePool(cityName) {
  const cityKey = normaliseCityKey(cityName);
  let pool = await fetchPoolWithRatings(cityKey);
  if (pool.length >= MIN_POOL_SIZE) return pool;

  const generated = await generatePlaces(cityName);
  if (generated.length) {
    const { error } = await supabase.from('places').upsert(generated, {
      onConflict: 'city_key,name',
      ignoreDuplicates: true,
    });
    if (error) throw new Error(`ensurePlacePool insert: ${error.message}`);
  }

  return fetchPoolWithRatings(cityKey);
}

async function buildGuideForCity(tripCity, participants) {
  const pool = await ensurePlacePool(tripCity.name);
  if (!pool.length) return;

  const byName = new Map(pool.map((p) => [p.name.toLowerCase().trim(), p]));
  const { recommendations, exclusions } = await generateGuide({
    cityName: tripCity.name,
    places: pool,
    participants,
  });

  const recRows = recommendations
    .map((r, i) => {
      const place = byName.get(r.place_name?.toLowerCase().trim());
      if (!place) return null;
      return {
        trip_id: tripCity.trip_id,
        trip_city_id: tripCity.id,
        place_id: place.id,
        personalised_blurb: r.personalised_blurb,
        attribution: r.attribution || null,
        rank: i,
      };
    })
    .filter(Boolean);

  const exclusionRows = exclusions
    .map((e) => {
      const place = byName.get(e.place_name?.toLowerCase().trim());
      if (!place) return null;
      return {
        trip_id: tripCity.trip_id,
        trip_city_id: tripCity.id,
        place_id: place.id,
        reason: e.reason,
        kind: e.kind === 'hard-rule' ? 'hard-rule' : 'judgement',
      };
    })
    .filter(Boolean);

  if (recRows.length) {
    const { error } = await supabase.from('trip_recommendations').upsert(recRows, {
      onConflict: 'trip_city_id,place_id',
    });
    if (error) throw new Error(`buildGuideForCity recs: ${error.message}`);
  }
  if (exclusionRows.length) {
    const { error } = await supabase.from('trip_exclusions').upsert(exclusionRows, {
      onConflict: 'trip_city_id,place_id',
    });
    if (error) throw new Error(`buildGuideForCity exclusions: ${error.message}`);
  }
}

/** One retry with a short backoff — Claude/Supabase calls occasionally hit a
 * transient error (rate limit, network blip); worth one more attempt before
 * giving up on a city. */
async function withRetry(fn) {
  try {
    return await fn();
  } catch (err) {
    console.error('buildGuideForCity attempt 1 failed, retrying once:', err.message);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return fn();
  }
}

/**
 * Generate (or regenerate) the guide for every city in a trip, then mark it
 * ready. Cities are generated in parallel and independently — one city
 * failing (even after a retry) must never block the others, or leave the
 * trip stuck short of 'ready' forever.
 */
export async function buildGuidesForTrip(tripId) {
  const { data: cities, error: citiesError } = await supabase
    .from('trip_cities')
    .select('*')
    .eq('trip_id', tripId)
    .order('sort_order');
  if (citiesError) throw new Error(`buildGuidesForTrip cities: ${citiesError.message}`);

  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('*, participant_prefs(*)')
    .eq('trip_id', tripId);
  if (participantsError) throw new Error(`buildGuidesForTrip participants: ${participantsError.message}`);

  const results = await Promise.allSettled(
    cities.map((city) => withRetry(() => buildGuideForCity(city, participants)))
  );
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.error(`buildGuideForCity gave up on ${cities[i].name}:`, r.reason?.message ?? r.reason);
    }
  });

  await supabase.from('trips').update({ status: 'ready' }).eq('id', tripId);
}
