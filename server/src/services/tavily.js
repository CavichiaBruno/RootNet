const TAVILY_API_URL = 'https://api.tavily.com/search';

/**
 * Fetches real reference photos for a list of species names via Tavily web search.
 * Returns [{ name, imageUrl, source }], silently skipping any species that return no image.
 */
async function fetchSpeciesImages(speciesNames) {
  if (!speciesNames || !speciesNames.length) return [];

  const results = await Promise.allSettled(
    speciesNames.slice(0, 5).map(async (name) => {
      const res = await fetch(TAVILY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: process.env.TAVILY_API_KEY,
          query: `${name} plant species ecology identification`,
          include_images: true,
          max_results: 3,
          search_depth: 'basic',
        }),
      });

      if (!res.ok) return null;

      const data = await res.json();
      const imageUrl = data.images?.[0] || null;
      if (!imageUrl) return null;

      return {
        name,
        imageUrl,
        source: data.results?.[0]?.url || null,
      };
    })
  );

  return results
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value);
}

/**
 * Searches Tavily for top reference links for a species by name.
 * Returns [{ url, title }]
 */
async function searchSpeciesInfo(name) {
  const res = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: `${name} species ecology identification habitat`,
      include_images: false,
      max_results: 3,
      search_depth: 'basic',
    }),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || []).slice(0, 3).map((r) => ({ url: r.url, title: r.title }));
}

/**
 * Searches Tavily for indigenous/traditional restoration knowledge for a specific region.
 * Returns { answer, sources: [{ title, url, snippet }], images: [] }
 */
async function searchIndigenousKnowledge(regionName) {
  const res = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: `indigenous traditional ecological restoration practices ${regionName} community stewardship`,
      include_images: true,
      max_results: 5,
      search_depth: 'advanced',
      include_answer: true,
    }),
  });
  if (!res.ok) return { answer: null, sources: [], images: [] };
  const data = await res.json();
  return {
    answer: data.answer || null,
    sources: (data.results || []).slice(0, 5).map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.content?.slice(0, 300) || '',
    })),
    images: (data.images || []).slice(0, 4),
  };
}

/**
 * Searches Tavily for climate equity and environmental justice data for a region.
 * Returns { answer, sources: [{ title, url, snippet }], images: [] }
 */
async function searchEquityData(regionName) {
  const res = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: `climate vulnerability environmental justice marginalized indigenous communities ${regionName}`,
      include_images: true,
      max_results: 5,
      search_depth: 'advanced',
      include_answer: true,
    }),
  });
  if (!res.ok) return { answer: null, sources: [], images: [] };
  const data = await res.json();
  return {
    answer: data.answer || null,
    sources: (data.results || []).slice(0, 5).map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.content?.slice(0, 300) || '',
    })),
    images: (data.images || []).slice(0, 4),
  };
}

/**
 * Fetches images of indigenous communities and their land stewardship practices for a region.
 * Returns [imageUrl, ...]
 */
async function fetchIndigenousImages(regionName) {
  const queries = [
    `indigenous community land stewardship ${regionName} restoration`,
    `native peoples traditional agriculture ecosystem ${regionName}`,
  ];
  const results = await Promise.allSettled(
    queries.map(async (query) => {
      const res = await fetch(TAVILY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: process.env.TAVILY_API_KEY,
          query,
          include_images: true,
          max_results: 2,
          search_depth: 'basic',
        }),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.images || [];
    })
  );
  const all = results
    .filter((r) => r.status === 'fulfilled')
    .flatMap((r) => r.value);
  // Deduplicate
  return [...new Set(all)].slice(0, 6);
}

/**
 * Searches Tavily for success stories of ecosystem restoration in similar regions.
 * Returns { answer, sources: [{ title, url, snippet }] }
 */
async function searchRestorationSuccessStories(regionName) {
  const res = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: `successful ecosystem restoration project community ${regionName} results impact`,
      include_images: true,
      max_results: 5,
      search_depth: 'advanced',
      include_answer: true,
    }),
  });
  if (!res.ok) return { answer: null, sources: [], images: [] };
  const data = await res.json();
  return {
    answer: data.answer || null,
    sources: (data.results || []).slice(0, 5).map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.content?.slice(0, 300) || '',
    })),
    images: (data.images || []).slice(0, 3),
  };
}

/**
 * Searches Tavily news for recent invasive species detections and land degradation
 * events in the given region. Returns grouped alert arrays.
 */
async function searchInvasiveAlerts(regionName) {
  const queries = [
    {
      label: 'Invasive species alerts',
      query: `invasive species ${regionName} new detection threat`,
    },
    {
      label: 'Land degradation news',
      query: `${regionName} deforestation land degradation ecosystem loss`,
    },
  ];

  const results = await Promise.allSettled(
    queries.map(({ label, query }) =>
      fetch(TAVILY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: process.env.TAVILY_API_KEY,
          query,
          max_results: 4,
          search_depth: 'basic',
          topic: 'news',
          days: 365,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => ({
          label,
          items: (data?.results || []).slice(0, 4).map((r) => ({
            title: r.title,
            url: r.url,
            publishedDate: r.published_date || null,
            snippet: (r.content || '').slice(0, 200),
          })),
        }))
    )
  );

  return results
    .filter((r) => r.status === 'fulfilled' && r.value && r.value.items.length > 0)
    .map((r) => r.value);
}

export {
  fetchSpeciesImages,
  searchSpeciesInfo,
  searchIndigenousKnowledge,
  searchEquityData,
  searchRestorationSuccessStories,
  fetchIndigenousImages,
  searchInvasiveAlerts,
};
