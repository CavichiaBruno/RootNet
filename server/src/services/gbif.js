/**
 * Queries GBIF for historical species occurrences in a ±0.5° bounding box
 * around the given coordinates.
 */
async function getHistoricalSpecies(lat, lng) {
  const delta = 0.5;
  const minLng = lng - delta;
  const maxLng = lng + delta;
  const minLat = lat - delta;
  const maxLat = lat + delta;
  const wkt = `POLYGON((${minLng} ${minLat},${maxLng} ${minLat},${maxLng} ${maxLat},${minLng} ${maxLat},${minLng} ${minLat}))`;

  const url = new URL('https://api.gbif.org/v1/occurrence/search');
  url.searchParams.set('geometry', wkt);
  url.searchParams.set('limit', '300');
  url.searchParams.set('hasCoordinate', 'true');

  const response = await fetch(url.toString(), {
    headers: { 'User-Agent': 'RootNet/1.0 (hackathon@rootnet.app)' },
  });

  if (!response.ok) {
    throw new Error(`GBIF API error: ${response.status}`);
  }

  const data = await response.json();
  const seen = new Set();
  const species = [];

  for (const r of data.results || []) {
    const name = r.scientificName;
    if (name && !seen.has(name)) {
      seen.add(name);
      species.push({ name, lastSeen: r.eventDate || null });
    }
  }

  return species;
}

export { getHistoricalSpecies };
