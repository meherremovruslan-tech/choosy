// Decides whether a Google result is the place we asked about. Google always
// returns something close ("Sahib Restaurant" finds "Restaurant Shah"), so this
// is deliberately strict: losing a real place is cheap, showing a fake one isn't.

const STOPWORDS = new Set(['the', 'of', 'and', 'in', 'at', 'a', 'de', 'la', 'le', 'di', 'da', 'del', 'el']);
const VENUE_WORDS = new Set([
  'restaurant', 'cafe', 'coffee', 'bar', 'pub', 'bistro', 'restoran', 'ristorante', 'restaurante', 'lounge',
]);
// Google likes to spell sights out: "Topkapi Palace Museum", "Hagia Sophia Grand Mosque".
const SIGHT_WORDS = new Set([
  'museum', 'mosque', 'church', 'cathedral', 'temple', 'palace', 'castle', 'tower', 'park', 'square', 'market',
  'grand', 'great', 'national', 'art', 'complex',
]);
const VENUE_TYPES = new Set(['food', 'restaurant', 'cafe', 'bar', 'night_club']);
const LETTERS = { ə: 'e', ı: 'i', ø: 'o', ł: 'l', ß: 'ss', æ: 'ae', œ: 'oe', đ: 'd' };
const MAX_KM_FROM_CITY = 80;

export function words(text) {
  return (text ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[əıøłßæœđ]/g, (c) => LETTERS[c])
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/['’`]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** "Baku Ferris Wheel (Baku Eye)" is two names for one place. */
function aliases(name) {
  const inside = [...(name ?? '').matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
  return [(name ?? '').replace(/\([^)]*\)/g, ' '), ...inside];
}

function describe(name, ignored) {
  const all = words(name).filter((w) => !STOPWORDS.has(w));
  const core = all.filter((w) => !VENUE_WORDS.has(w) && ![...ignored].some((i) => sameWord(i, w)));
  return { core: core.length ? core : all, venue: all.filter((w) => VENUE_WORDS.has(w)) };
}

/** Same word, allowing for endings: "museum/museums", "archaeology/archaeological". */
function sameWord(a, b) {
  if (a === b) return true;
  const shorter = Math.min(a.length, b.length);
  if (shorter < 6 || Math.abs(a.length - b.length) > 3) return false;
  let same = 0;
  while (same < shorter && a[same] === b[same]) same++;
  return same >= shorter * 0.8;
}

export function sameName(ours, theirs, { ignored = new Set(), isSight = false } = {}) {
  // "Hamdi Restaurant - Eminönü" is a branch of Hamdi Restaurant.
  const b = describe((theirs ?? '').split(' - ')[0], ignored);
  if (!b.core.length) return false;
  return aliases(ours).some((alias) => {
    const a = describe(alias, ignored);
    if (!a.core.length) return false;
    // "Paris Cafe" and "Paris Bistro" are two different places.
    if (a.venue.length && b.venue.length && !a.venue.some((w) => b.venue.includes(w))) return false;
    if (a.core.join('') === b.core.join('')) return true;
    // Google may use a shorter name than ours. Extra words mean another place,
    // unless they only say what kind of sight it is.
    const extra = b.core.filter((w) => !a.core.some((x) => sameWord(x, w)));
    if (!extra.length) return true;
    return (
      isSight &&
      extra.every((w) => SIGHT_WORDS.has(w)) &&
      a.core.every((w) => SIGHT_WORDS.has(w) || b.core.some((x) => sameWord(x, w))) &&
      a.core.some((w) => !SIGHT_WORDS.has(w))
    );
  });
}

function kmBetween(a, b) {
  const rad = Math.PI / 180;
  const x = (b.longitude - a.longitude) * rad * Math.cos(((a.latitude + b.latitude) / 2) * rad);
  const y = (b.latitude - a.latitude) * rad;
  return Math.hypot(x, y) * 6371;
}

/** The Google place id for this place, or null if it's missing, closed or elsewhere. */
export function matchPlace(place, candidates, { cityName, cityLocation }) {
  const isVenue = words(`${place.name} ${place.category ?? ''}`).some((w) => VENUE_WORDS.has(w));
  const match = candidates.find((c) => {
    // A made-up "Nizami Bar" must not pass as Nizami Street.
    if (isVenue && !c.types?.some((t) => VENUE_TYPES.has(t))) return false;
    if (!c.location || kmBetween(cityLocation, c.location) > MAX_KM_FROM_CITY) return false;
    const country = (c.formattedAddress ?? '').split(',').pop();
    const isSight = !isVenue && c.types?.some((t) => t === 'tourist_attraction' || t.endsWith('museum'));
    const ignored = new Set([...words(cityName), ...words(country)]);
    return [place.name, place.local_name].some((n) => n && sameName(n, c.displayName?.text, { ignored, isSight }));
  });
  if (!match || (match.businessStatus && match.businessStatus !== 'OPERATIONAL')) return null;
  return match.id;
}
