import 'server-only';
import { matchPlace } from './placeMatch';

const SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';
const FIELDS = ['id', 'displayName', 'businessStatus', 'formattedAddress', 'location', 'types'];

async function searchPlaces(textQuery) {
  const res = await fetch(SEARCH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY?.trim() ?? '',
      'X-Goog-FieldMask': FIELDS.map((f) => `places.${f}`).join(','),
    },
    body: JSON.stringify({ textQuery, pageSize: 3, languageCode: 'en' }),
    signal: AbortSignal.timeout(10_000),
  });
  // 429 is the daily cap we set in Google Cloud (150 searches, about 4 new cities).
  if (!res.ok) throw new Error(`Google Places search failed: ${res.status}`);
  return (await res.json()).places ?? [];
}

/**
 * Look every place up on Google Maps. Adds google_place_id (null when the place
 * is missing, closed, or a duplicate) and checked_at. Throws if Google can't be
 * reached, so an unchecked place never passes for a real one.
 *
 * Only the id is kept: Google's terms don't allow storing the rest.
 */
export async function verifyPlaces(cityName, places, knownIds = []) {
  if (!places.length) return [];
  const [city] = await searchPlaces(cityName);
  if (!city?.location) throw new Error(`Google Places doesn't know the city ${cityName}`);

  const results = await Promise.all(places.map((p) => searchPlaces(`${p.name}, ${cityName}`)));
  const seen = new Set(knownIds);
  const checked_at = new Date().toISOString();

  return places.map((place, i) => {
    let id = matchPlace(place, results[i], { cityName, cityLocation: city.location });
    if (seen.has(id)) id = null;
    if (id) seen.add(id);
    return { ...place, google_place_id: id, checked_at };
  });
}
