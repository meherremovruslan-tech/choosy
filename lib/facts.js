import 'server-only';
import { supabase } from './supabase';
import { generateFunFacts, normaliseCityKey } from './claude';

/**
 * Make sure every city in the list has cached fun facts, generating (once,
 * shared across all trips to that city — same lifecycle as the place pool)
 * for whichever ones don't yet. Never throws — a failed or slow generation
 * must not affect trip creation; the waiting page just shows no facts.
 */
export async function ensureCityFacts(cities) {
  if (!cities?.length) return;

  const keyed = cities.map((c) => ({ name: c.name, city_key: normaliseCityKey(c.name) }));
  const { data: existing } = await supabase
    .from('city_facts')
    .select('city_key')
    .in('city_key', keyed.map((c) => c.city_key));
  const haveKeys = new Set((existing ?? []).map((r) => r.city_key));

  const missing = keyed.filter((c) => !haveKeys.has(c.city_key));
  if (!missing.length) return;

  try {
    const generated = await generateFunFacts(missing);
    const byName = new Map(generated.map((g) => [g.name, g.facts]));
    const rows = missing
      .map((c) => ({ city_key: c.city_key, facts: byName.get(c.name) ?? [] }))
      .filter((r) => r.facts.length);
    if (rows.length) {
      const { error } = await supabase
        .from('city_facts')
        .upsert(rows, { onConflict: 'city_key', ignoreDuplicates: true });
      if (error) throw new Error(error.message);
    }
  } catch (err) {
    console.error('ensureCityFacts failed:', err.message);
  }
}

/** Cached facts for a trip's cities, flattened into one list. */
export async function fetchCityFacts(cityNames) {
  if (!cityNames?.length) return [];
  const keys = cityNames.map(normaliseCityKey);
  const { data } = await supabase.from('city_facts').select('facts').in('city_key', keys);
  return (data ?? []).flatMap((r) => r.facts ?? []);
}
