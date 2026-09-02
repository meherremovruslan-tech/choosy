/**
 * The full vibe catalogue, plus which ones don't make sense for a given
 * destination (e.g. offering "Wine bars" for a trip to Medina). Heuristic,
 * not exhaustive — extend DRY_DESTINATION_PATTERN as more cases come up.
 */
export const ALL_VIBES = [
  { label: 'Wine bars', tags: ['alcohol'] },
  { label: 'Live music', tags: [] },
  { label: 'Museums', tags: [] },
  { label: 'Local markets', tags: [] },
  { label: 'Late nights', tags: [] },
  { label: 'Quiet mornings', tags: [] },
  { label: 'Design & architecture', tags: [] },
  { label: 'Street food', tags: [] },
  { label: 'Nature & outdoors', tags: [] },
  { label: 'Shopping', tags: [] },
];

const DRY_DESTINATION_PATTERN =
  /\b(mecca|makkah|medina|madinah|madina|riyadh|jeddah|dammam|khobar|taif|abha|saudi\s*arabia)\b/i;

export function isAlcoholRestricted(destinationName = '') {
  return DRY_DESTINATION_PATTERN.test(destinationName);
}

/**
 * Vibe options to actually offer for a trip. Preferences are collected once
 * per traveller and reused across every city on the trip (see lib/guide.js),
 * so a vibe only stays on the list if every city on the trip can honour it —
 * one restricted leg is enough to drop it for the whole trip.
 */
export function getVibesForDestinations(destinationNames = []) {
  const names = Array.isArray(destinationNames) ? destinationNames : [destinationNames];
  if (!names.some(isAlcoholRestricted)) return ALL_VIBES;
  return ALL_VIBES.filter((v) => !v.tags.includes('alcohol'));
}
