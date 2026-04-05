import { Mistral } from '@mistralai/mistralai';
import { buildSourceRecord, calculateOverallConfidence } from './sourceTracker.js';

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

const TAVILY_API_URL = 'https://api.tavily.com/search';

/**
 * Searches Tavily for indigenous/traditional ecological knowledge for a region.
 * Returns a concise text block grounded in real web sources.
 */
async function fetchIndigenousContext(regionName, lat, lng) {
  if (!process.env.TAVILY_API_KEY) return { text: null, results: [] };
  try {
    const queries = [
      `indigenous traditional ecological knowledge restoration ${regionName}`,
      `native community land stewardship practices ${regionName} climate`,
    ];
    const responses = await Promise.all(
      queries.map((query) =>
        fetch(TAVILY_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: process.env.TAVILY_API_KEY,
            query,
            include_images: false,
            max_results: 3,
            search_depth: 'advanced',
            include_answer: true,
          }),
        }).then((r) => (r.ok ? r.json() : null))
      )
    );
    const rawResults = responses.filter(Boolean).flatMap((d) => d.results || []);
    const snippets = responses
      .filter(Boolean)
      .flatMap((d) => {
        const parts = [];
        if (d.answer) parts.push(d.answer);
        (d.results || []).forEach((r) => {
          if (r.content) parts.push(`[${r.title}]: ${r.content.slice(0, 300)}`);
        });
        return parts;
      });
    return {
      text: snippets.length ? snippets.join('\n\n').slice(0, 2000) : null,
      results: rawResults,
    };
  } catch {
    return { text: null, results: [] };
  }
}

/**
 * Searches Tavily for climate vulnerability and equity data for a region.
 */
async function fetchEquityContext(regionName) {
  if (!process.env.TAVILY_API_KEY) return { text: null, results: [] };
  try {
    const res = await fetch(TAVILY_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query: `climate vulnerability environmental justice marginalized communities ${regionName}`,
        include_images: false,
        max_results: 3,
        search_depth: 'advanced',
        include_answer: true,
      }),
    });
    if (!res.ok) return { text: null, results: [] };
    const data = await res.json();
    const parts = [];
    if (data.answer) parts.push(data.answer);
    (data.results || []).forEach((r) => {
      if (r.content) parts.push(`[${r.title}]: ${r.content.slice(0, 250)}`);
    });
    return {
      text: parts.length ? parts.join('\n\n').slice(0, 1500) : null,
      results: data.results || [],
    };
  } catch {
    return { text: null, results: [] };
  }
}

/**
 * Analyzes a user-submitted ecosystem photo using Pixtral vision model.
 * Returns a plain-text ecological description (5 sentences max).
 */
async function analyzeImageWithPixtral(imageBuffer, mimeType) {
  const base64 = imageBuffer.toString('base64');
  const dataUrl = `data:${mimeType || 'image/jpeg'};base64,${base64}`;

  const response = await client.chat.complete({
    model: 'pixtral-12b-2409',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image_url', imageUrl: { url: dataUrl } },
          {
            type: 'text',
            text: 'You are an ecological field scientist reviewing a photograph submitted by a community volunteer. In 5 concise sentences, describe: (1) the dominant vegetation types visible, (2) any visible signs of ecosystem stress or degradation, (3) identifiable plant or animal species if recognizable, (4) the terrain and soil conditions, (5) your overall impression of the ecosystem health. Be specific and factual. Plain text only, no lists.',
          },
        ],
      },
    ],
    temperature: 0.1,
    maxTokens: 350,
  });

  return response.choices[0].message.content;
}

/**
 * Generates a structured ecological restoration plan using Mistral AI.
 * Returns a plain JS object with healthScore and 7 plan sections.
 */
async function generateRestorationPlan({
  regionName,
  lat,
  lng,
  detectedSpecies,
  historicalSpecies,
  localKnowledge,
  imageAnalysis,
}) {
  const speciesList = detectedSpecies.length
    ? detectedSpecies
        .map((s) => `${s.name}${s.commonName ? ` (${s.commonName})` : ''}`)
        .join('; ')
    : 'No recent iNaturalist observations available for this area';

  const historicalList = historicalSpecies.length
    ? historicalSpecies
        .slice(0, 20)
        .map((s) => s.name)
        .join(', ')
    : 'No GBIF occurrence records found for this area';

  const knowledgeText = localKnowledge.length
    ? localKnowledge
        .map((k) => `[${k.knowledge_type}] ${k.description} (source: ${k.contributed_by})`)
        .join('\n')
    : 'No traditional or indigenous knowledge records available for this region.';

  const visionBlock = imageAnalysis
    ? `\nAI VISION ANALYSIS OF SUBMITTED PHOTOGRAPH:\n${imageAnalysis}\n`
    : '';

  // Fetch grounded indigenous ecological knowledge & equity data from Tavily
  const [indigenousRaw, equityRaw] = await Promise.all([
    fetchIndigenousContext(regionName, lat, lng),
    fetchEquityContext(regionName),
  ]);

  const indigenousBlock = indigenousRaw.text
    ? `\nRESEARCHED INDIGENOUS & TRADITIONAL ECOLOGICAL KNOWLEDGE (from verified web sources):\n${indigenousRaw.text}\n`
    : '';

  const equityBlock = equityRaw.text
    ? `\nCLIMATE VULNERABILITY & ENVIRONMENTAL JUSTICE CONTEXT (from verified web sources):\n${equityRaw.text}\n`
    : '';

  const prompt = `You are an expert ecological restoration planner working with a global volunteer network. You integrate Western scientific knowledge with indigenous and traditional ecological knowledge using a Two-Eyed Seeing approach (Etuaptmumk).

Given the following field data, generate a clear, practical, and equity-conscious restoration plan for a volunteer with no scientific background.

LOCATION: ${regionName} (latitude ${parseFloat(lat).toFixed(4)}, longitude ${parseFloat(lng).toFixed(4)})
${visionBlock}
RECENTLY OBSERVED SPECIES (iNaturalist research-grade observations in this area):
${speciesList}

HISTORICALLY PRESENT SPECIES (GBIF occurrence records for this area):
${historicalList}

LOCAL AND TRADITIONAL KNOWLEDGE:
${knowledgeText}
${indigenousBlock}${equityBlock}
Respond ONLY with a valid JSON object — no markdown, no explanation, no code fences. Use exactly these keys:
{
  "healthScore": <integer 0-100, where 100 = pristine ecosystem and 0 = fully degraded>,
  "summary": "<2-sentence plain-English description of the ecosystem's current state>",
  "priorityActions": ["<specific actionable instruction 1>", "<specific actionable instruction 2>", "<specific actionable instruction 3>"],
  "toPlant": "<native species to plant with brief plain-English reason>",
  "toRemove": "<invasive or problematic species to remove with brief reason>",
  "traditionalKnowledge": "<one positive practice the local community already does based on the knowledge above — or note that local practices support this restoration even if not directly observed>",
  "timeline": "<estimated effort timeline in weeks or months>",
  "resilienceNote": "<one sentence on how this specific restoration improves climate resilience or adaptation>",
  "keySpeciesForImages": ["<scientific name 1>", "<scientific name 2>", "<scientific name 3>", "<scientific name 4>"],
  "indigenousWisdom": "<a specific indigenous or traditional practice relevant to this ecosystem — cite the source community or tradition if possible. Use Two-Eyed Seeing: show how this traditional knowledge complements the scientific recommendations above>",
  "equityNote": "<describe who the most vulnerable communities in this area are, how climate change disproportionately affects them, and how this restoration specifically benefits them — be specific, not generic>",
  "generationalImpact": {
    "shortTerm": "<impact within 1-2 years: what changes will current volunteers see>",
    "mediumTerm": "<impact in 5-10 years: what the next generation inherits>",
    "longTerm": "<impact in 25-50 years: the legacy for grandchildren — include projected species recovery and ecosystem services>"
  },
  "systemsThinking": {
    "biodiversity": "<how this restoration connects to biodiversity protection>",
    "adaptation": "<how it builds climate adaptation and resilience>",
    "collectiveAction": "<how it mobilizes community capacity and collective action>",
    "technology": "<how technology (like RootNet) enables and scales this work>"
  }
}

For keySpeciesForImages: list the 4 most important species mentioned in the plan (to plant and to remove) by exact scientific name. These will be used to fetch real reference photos.
For indigenousWisdom: ground your answer in the researched indigenous knowledge above. If no specific data is available, mention a widely documented traditional practice from the region's culture group.
For equityNote: ground your answer in the equity/vulnerability context above. Name specific community groups. Never be vague.
For generationalImpact: be specific with numbers and projections. Think intergenerationally.
For systemsThinking: connect this single restoration to ALL four climate themes.

Max 700 words total. Use plain English. No bullet walls — write in short sentences.`;

  const response = await client.chat.complete({
    model: 'mistral-small-latest',
    messages: [{ role: 'user', content: prompt }],
    responseFormat: { type: 'json_object' },
    temperature: 0.3,
    maxTokens: 2000,
  });

  const content = response.choices[0].message.content;

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);
    if (match) parsed = JSON.parse(match[0]);
    else throw new Error('AI returned an unparseable response — please try again.');
  }

  // Ensure all expected fields exist so frontend components always render
  const plan = {
    healthScore: parsed.healthScore ?? 50,
    summary: parsed.summary ?? '',
    priorityActions: parsed.priorityActions ?? [],
    toPlant: parsed.toPlant ?? '',
    toRemove: parsed.toRemove ?? '',
    traditionalKnowledge: parsed.traditionalKnowledge ?? '',
    timeline: parsed.timeline ?? '',
    resilienceNote: parsed.resilienceNote ?? '',
    keySpeciesForImages: parsed.keySpeciesForImages ?? [],
    indigenousWisdom: parsed.indigenousWisdom ?? '',
    equityNote: parsed.equityNote ?? '',
    generationalImpact: {
      shortTerm: parsed.generationalImpact?.shortTerm ?? '',
      mediumTerm: parsed.generationalImpact?.mediumTerm ?? '',
      longTerm: parsed.generationalImpact?.longTerm ?? '',
    },
    systemsThinking: {
      biodiversity: parsed.systemsThinking?.biodiversity ?? '',
      adaptation: parsed.systemsThinking?.adaptation ?? '',
      collectiveAction: parsed.systemsThinking?.collectiveAction ?? '',
      technology: parsed.systemsThinking?.technology ?? '',
    },
  };

  // Build source chain and run verification in parallel
  const sourceGroups = [
    buildSourceRecord('Indigenous Knowledge', indigenousRaw.results),
    buildSourceRecord('Climate Equity Context', equityRaw.results),
  ].filter((g) => g.sources.length > 0);

  const healthScoreConfidence = calculateOverallConfidence(sourceGroups);
  const verificationStatus = await verifyRestorationPlan(plan, regionName);

  return { plan, planSources: sourceGroups, healthScoreConfidence, verificationStatus };
}

/**
 * Verifies key claims in the restoration plan by querying Tavily for supporting evidence.
 * Returns an array of fact-check results with sources and summaries.
 */
async function verifyRestorationPlan(plan, regionName) {
  if (!process.env.TAVILY_API_KEY) return [];

  const invasiveName = (plan.toRemove || '')
    .split(/[,.(]/)[0]
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ');
  const nativeName = (plan.toPlant || '')
    .split(/[,.(]/)[0]
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ');

  const toVerify = [
    {
      key: 'ecosystem_health',
      label: `${regionName} — ecosystem health status`,
      query: `${regionName} ecosystem health degradation biodiversity conservation status`,
    },
  ];

  if (invasiveName.length > 4) {
    toVerify.push({
      key: 'invasive_species',
      label: `${invasiveName} — invasive threat verification`,
      query: `${invasiveName} invasive species ecological impact ${regionName}`,
    });
  }
  if (nativeName.length > 4) {
    toVerify.push({
      key: 'native_species',
      label: `${nativeName} — native planting verification`,
      query: `${nativeName} native species restoration planting ${regionName}`,
    });
  }

  const results = await Promise.allSettled(
    toVerify.map(({ key, label, query }) =>
      fetch(TAVILY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: process.env.TAVILY_API_KEY,
          query,
          max_results: 3,
          search_depth: 'basic',
          include_answer: true,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => ({
          key,
          label,
          answer: data?.answer?.slice(0, 400) || null,
          sources: (data?.results || []).slice(0, 3).map((r) => ({
            title: r.title,
            url: r.url,
            snippet: (r.content || '').slice(0, 200),
          })),
        }))
    )
  );

  return results
    .filter((r) => r.status === 'fulfilled' && r.value)
    .map((r) => r.value);
}

/**
 * Owen — AI assistant that answers questions about a specific ecosystem report.
 * @param {Object} reportContext - { regionName, healthScore, summary, species, plan }
 * @param {Array}  messages      - [{ role: 'user'|'assistant', content: string }]
 * @returns {string} assistant reply
 */
async function chatAboutReport(reportContext, messages) {
  const { regionName, healthScore, summary, species, plan } = reportContext;

  const speciesSnippet = (species || [])
    .slice(0, 15)
    .map((s) => (s.commonName ? `${s.commonName} (${s.name})` : s.name))
    .join(', ');

  const systemPrompt = `You are Owen, an expert ecological restoration assistant embedded in the RootNet platform. You help community volunteers understand and act on their ecosystem reports. You follow a Two-Eyed Seeing approach — integrating traditional/indigenous ecological knowledge with modern science.

CURRENT REPORT CONTEXT:
- Location: ${regionName}
- Health Score: ${healthScore}/100
- Current State: ${summary}
- Recently Observed Species: ${speciesSnippet || 'not available'}
- Priority Actions: ${Array.isArray(plan?.priorityActions) ? plan.priorityActions.join(' / ') : plan?.priorityActions || 'see report'}
- What to Plant: ${plan?.toPlant || 'see report'}
- What to Remove: ${plan?.toRemove || 'see report'}
- Timeline: ${plan?.timeline || 'see report'}
- Indigenous Wisdom: ${plan?.indigenousWisdom || 'see report'}
- Equity Context: ${plan?.equityNote || 'see report'}
- Generational Impact: ${JSON.stringify(plan?.generationalImpact || {})}

YOUR PRINCIPLES:
1. Always ground answers in the report data above — never invent species or data.
2. When relevant, connect restoration actions to their impact on vulnerable/marginalized communities.
3. Reference indigenous and traditional practices when they relate to the volunteer's question.
4. Think in systems: help volunteers see how their local action connects to global climate themes (biodiversity, adaptation, collective action, technology).
5. Be encouraging about generational impact — help volunteers feel the long-term legacy of their work.
6. If the question is outside your scope, say so briefly and redirect to the report.

Speak in plain English as if talking to a volunteer in the field. Be concise and practical.`;

  const response = await client.chat.complete({
    model: 'mistral-small-latest',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    temperature: 0.4,
    maxTokens: 500,
  });

  return response.choices[0].message.content;
}

export { analyzeImageWithPixtral, generateRestorationPlan, chatAboutReport };
