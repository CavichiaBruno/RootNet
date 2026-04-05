/**
 * Queries the iNaturalist observations API for recently recorded species
 * near the given coordinates (open endpoint, no auth required).
 * Returns up to 30 unique species observed in the area.
 */
async function identifySpecies(lat, lng) {
  const url = new URL('https://api.inaturalist.org/v1/observations');
  url.searchParams.set('lat', lat);
  url.searchParams.set('lng', lng);
  url.searchParams.set('radius', '10'); // km
  url.searchParams.set('per_page', '50');
  url.searchParams.set('order', 'desc');
  url.searchParams.set('order_by', 'observed_on');
  url.searchParams.set('quality_grade', 'research');
  url.searchParams.set('photos', 'true');

  const response = await fetch(url.toString(), {
    headers: { 'User-Agent': 'RootNet/1.0 (hackathon@rootnet.app)' },
  });

  if (!response.ok) {
    const text = await response.text();
    // 401 means the CV endpoint now requires auth — degrade gracefully upstream
    throw new Error(`iNaturalist API error ${response.status}: ${text}`);
  }

  const data = await response.json();
  const seen = new Set();
  const species = [];

  for (const obs of data.results || []) {
    const taxon = obs.taxon;
    if (!taxon || seen.has(taxon.id)) continue;
    seen.add(taxon.id);
    const rawPhotoUrl = taxon.default_photo?.url || null;
    const photoUrl = rawPhotoUrl
      ? rawPhotoUrl.replace('square', 'medium')
      : null;

    species.push({
      name: taxon.name,
      commonName: taxon.preferred_common_name || null,
      description: taxon.wikipedia_summary?.trim() || null,
      score: 1.0, // research-grade observations
      taxonId: taxon.id,
      photoUrl,
    });
    if (species.length >= 30) break;
  }

  return species;
}

export { identifySpecies };
