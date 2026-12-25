/** Opens the exact place on Google Maps. Free: a plain link, not an API call. */
export function mapLink(place, cityName) {
  if (!place?.google_place_id) return null;
  const params = new URLSearchParams({
    api: '1',
    query: [place.name, cityName].filter(Boolean).join(', '),
    query_place_id: place.google_place_id,
  });
  return `https://www.google.com/maps/search/?${params}`;
}
