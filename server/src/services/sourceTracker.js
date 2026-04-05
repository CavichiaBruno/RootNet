const ACADEMIC_DOMAINS = [
  'pubmed.ncbi.nlm.nih.gov',
  'nature.com',
  'science.org',
  'sciencedirect.com',
  'jstor.org',
  'springer.com',
  'wiley.com',
  'tandfonline.com',
  'ecologyandsociety.org',
  'conbio.org',
  'bioone.org',
  'pnas.org',
  'mdpi.com',
  'frontiersin.org',
  'researchgate.net',
];

const ORGANIZATION_DOMAINS = [
  'iucn.org',
  'worldwildlife.org',
  'un.org',
  'who.int',
  'worldbank.org',
  'gbif.org',
  'inaturalist.org',
  'conservation.org',
  'tnc.org',
  'worldresources.org',
  'ipcc.ch',
  'unep.org',
  'fao.org',
  'cbd.int',
];

function getDomain(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

function scoreCredibility(url) {
  const domain = getDomain(url);
  if (!domain) return 0.5;
  if (domain.endsWith('.edu') || domain.endsWith('.gov')) return 0.95;
  if (ACADEMIC_DOMAINS.some((d) => domain.includes(d))) return 0.90;
  if (ORGANIZATION_DOMAINS.some((d) => domain.includes(d))) return 0.85;
  if (
    ['nationalgeographic.com', 'smithsonianmag.com', 'bbc.com', 'reuters.com', 'newscientist.com'].some(
      (d) => domain.includes(d)
    )
  )
    return 0.75;
  return 0.55;
}

function categorizeSource(url) {
  const domain = getDomain(url);
  if (!domain) return 'web';
  if (domain.endsWith('.edu')) return 'academic';
  if (domain.endsWith('.gov')) return 'government';
  if (ACADEMIC_DOMAINS.some((d) => domain.includes(d))) return 'academic';
  if (ORGANIZATION_DOMAINS.some((d) => domain.includes(d))) return 'organization';
  return 'web';
}

/**
 * Builds a structured source record from raw Tavily results.
 * Scores credibility and categorizes each source by domain type.
 */
function buildSourceRecord(queryLabel, tavilyResults = []) {
  const sources = tavilyResults.map((r) => ({
    title: r.title || '',
    url: r.url || '',
    snippet: (r.content || '').slice(0, 250),
    credibility: scoreCredibility(r.url || ''),
    category: categorizeSource(r.url || ''),
  }));
  const avgCredibility =
    sources.length
      ? sources.reduce((sum, s) => sum + s.credibility, 0) / sources.length
      : 0.5;
  return { queryLabel, sources, avgCredibility };
}

/**
 * Calculates an overall source confidence score (0–100) from multiple source groups.
 * Scales the average credibility (0.5–0.95) to a 40–100 range.
 */
function calculateOverallConfidence(sourceGroups = []) {
  const allSources = sourceGroups.flatMap((g) => g.sources || []);
  if (!allSources.length) return 50;
  const avg = allSources.reduce((sum, s) => sum + (s.credibility || 0.5), 0) / allSources.length;
  return Math.round(40 + ((avg - 0.5) / 0.45) * 60);
}

export { buildSourceRecord, calculateOverallConfidence, scoreCredibility, categorizeSource };
