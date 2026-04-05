import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '../../.env') });

import pool from './index.js';

async function seed() {
  // Clear existing data so the script is safely re-runnable
  await pool.query('DELETE FROM restoration_actions');
  await pool.query('DELETE FROM reports');
  await pool.query('DELETE FROM local_knowledge');

  // ── Local / traditional knowledge for Alta Verapaz, Guatemala ──────────────
  const knowledge = [
    {
      region_name: 'Alta Verapaz, Guatemala',
      lat_center: 15.5,
      lng_center: -90.5,
      radius_km: 80,
      knowledge_type: 'seasonal_pattern',
      description:
        "Local Q'eqchi' Maya communities practice milpa agriculture — rotating maize, beans, and squash — which maintains soil nitrogen, prevents erosion, and provides living groundcover between planting seasons. This three-sisters system has protected topsoil in this region for centuries.",
      contributed_by: 'CARE Guatemala',
    },
    {
      region_name: 'Alta Verapaz, Guatemala',
      lat_center: 15.5,
      lng_center: -90.5,
      radius_km: 80,
      knowledge_type: 'warning_sign',
      description:
        "The absence of the Resplendent Quetzal (Pharomachrus mocinno) from a forest patch is a strong local indicator of cloud forest canopy degradation. Community forest guards treat Quetzal sightings as a health monitor — where Quetzals nest, the canopy is intact.",
      contributed_by: 'Defensores de la Naturaleza',
    },
    {
      region_name: 'Alta Verapaz, Guatemala',
      lat_center: 15.5,
      lng_center: -90.5,
      radius_km: 80,
      knowledge_type: 'plant_use',
      description:
        'Madre cacao (Gliricidia sepium) is planted by local farmers along field edges as living fences. It fixes atmospheric nitrogen, creates shade corridors for shade-tolerant understory plants, and its deep root system prevents slippage on steep volcanic slopes common in this region.',
      contributed_by: 'IUCN Guatemala Chapter',
    },
  ];

  for (const k of knowledge) {
    await pool.query(
      `INSERT INTO local_knowledge
         (region_name, lat_center, lng_center, radius_km, knowledge_type, description, contributed_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [k.region_name, k.lat_center, k.lng_center, k.radius_km, k.knowledge_type, k.description, k.contributed_by]
    );
  }

  // ── Demo ecosystem reports for the map ─────────────────────────────────────
  const reports = [
    {
      lat: 15.52,
      lng: -90.48,
      region_name: 'Alta Verapaz, Guatemala',
      species_detected: [
        { name: 'Cedrela odorata', commonName: 'Spanish cedar', score: 0.91, taxonId: 56923, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/1234/medium.jpg' },
        { name: 'Heliconia latispatha', commonName: 'Expanded lobster-claw', score: 0.85, taxonId: 57234, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/5678/medium.jpg' },
        { name: 'Miconia calvescens', commonName: 'Velvet tree', score: 0.78, taxonId: 58012, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/9012/medium.jpg' },
      ],
      restoration_plan: {
        healthScore: 38,
        summary:
          'This cloud forest edge in Alta Verapaz shows significant stress from agricultural encroachment. Native cedar and heliconia persist but the invasive Miconia calvescens is outcompeting native shrubs and blocking natural regeneration.',
        priorityActions: [
          'Remove Miconia calvescens patches starting from the forest edge inward — cut at root level and bag all seed heads before disposal.',
          'Plant Quercus skinneri (Guatemalan oak) seedlings in cleared areas to begin restoring the canopy layer.',
          'Establish a 10-metre Gliricidia sepium buffer along the field boundary as a living nitrogen-fixing fence.',
        ],
        toPlant:
          'Quercus skinneri (Guatemalan oak) for canopy, Chamaedorea elegans (parlour palm) for understory density, and Piper auritum (hoja santa) as fast-growing groundcover to suppress weed regrowth.',
        toRemove:
          'Miconia calvescens (velvet tree) — highly invasive, allelopathic, and smothers native vegetation. Remove manually; never burn as seeds survive fire.',
        traditionalKnowledge:
          "Local Q'eqchi' communities already practice milpa rotation which keeps the surrounding soil alive between seasons. This existing practice should be maintained and expanded as a buffer zone around the restoration site.",
        timeline:
          'Months 1–2: invasive removal. Months 3–6: planting phase during wet season. Month 12: first canopy health assessment.',
        resilienceNote:
          'Restoring oak canopy on this slope directly reduces landslide risk and improves dry-season water retention in the watershed that supplies the community downstream.',
        keySpeciesForImages: ['Quercus skinneri', 'Miconia calvescens', 'Chamaedorea elegans', 'Gliricidia sepium'],
        indigenousWisdom:
          "The Q'eqchi' Maya three-sisters milpa system (maize, beans, squash) has maintained soil health in this region for over 1,000 years. Their understanding of forest-agriculture edges — known locally as 'k'iche' — identifies specific indicator plants that signal soil readiness for planting. This traditional knowledge directly complements our scientific soil analysis and informs the buffer zone design in this plan.",
        equityNote:
          "The Q'eqchi' Maya communities surrounding this site are among Guatemala's most marginalized populations, with limited access to government conservation resources. Climate change is intensifying dry-season droughts that threaten their subsistence agriculture. This restoration specifically benefits them by stabilizing the watershed that supplies their drinking water and irrigates their milpa fields — directly protecting food security for approximately 800 families downstream.",
        generationalImpact: {
          shortTerm: 'Within 2 years, invasive removal and pioneer planting will stabilize the slope and reduce erosion by an estimated 60%. Volunteers will see native seedlings establishing and local bird species returning to the forest edge.',
          mediumTerm: "By 2035, the restored canopy will provide continuous habitat corridor for the Resplendent Quetzal and 15+ native bird species. The watershed will deliver 30% more clean water during dry season. Q'eqchi' youth trained as forest monitors will hold permanent conservation roles.",
          longTerm: 'By 2050, this patch will be a mature cloud forest refugium sheltering 50+ species from regional temperature increases. The community will have 25+ years of ecological monitoring data — a generational knowledge base that blends Q\'eqchi\' wisdom with scientific observation, available to their grandchildren.',
        },
        systemsThinking: {
          biodiversity: 'Restoring the oak canopy recreates habitat for the endangered Resplendent Quetzal and dozens of epiphyte species that depend on intact cloud forest — directly addressing the regional biodiversity crisis.',
          adaptation: 'The restored forest slope acts as a natural barrier against landslides and floods, protecting the downstream community from the extreme weather events that climate change is making more frequent in Central America.',
          collectiveAction: "RootNet empowers Q'eqchi' volunteers to document and lead their own restoration — building local conservation capacity that doesn't depend on external organizations. This is community-led climate action.",
          technology: "RootNet's AI analysis of satellite and field photos gives this community access to ecological assessment tools that previously required expensive consultant visits. The platform scales indigenous-led restoration globally.",
        },
      },
      health_score: 38,
    },
    {
      lat: 15.48,
      lng: -90.55,
      region_name: 'Alta Verapaz, Guatemala',
      species_detected: [
        { name: 'Quercus skinneri', commonName: 'Guatemalan oak', score: 0.93, taxonId: 56100, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/3456/medium.jpg' },
        { name: 'Pinus maximinoi', commonName: 'Hartweg pine', score: 0.88, taxonId: 56210, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/7890/medium.jpg' },
        { name: 'Tillandsia multicaulis', commonName: 'Air plant', score: 0.82, taxonId: 57890, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/1122/medium.jpg' },
      ],
      restoration_plan: {
        healthScore: 72,
        summary:
          'This montane forest patch retains a healthy mix of native oak and pine with good epiphyte presence — a reliable sign of air quality and humidity. Some understory gaps exist but the overall canopy structure is intact and promising.',
        priorityActions: [
          'Fill understory gaps with shade-tolerant native bromeliads and ferns to prevent invasive grass incursion.',
          'Mark and protect the three largest Quercus skinneri specimens as permanent seed trees.',
          'Clear Cynodon dactylon from the northern forest floor section — it is preventing native seedling establishment.',
        ],
        toPlant:
          'Rhodospatha wendlandii (aroid) and native Selaginella species for groundcover diversity. Magnolia guatemalensis for mid-canopy enrichment.',
        toRemove:
          "Cynodon dactylon (Bermuda grass) from forest floor gaps — it excludes native seedlings and dries out quickly in dry season, increasing fire risk.",
        traditionalKnowledge:
          'Quetzal sightings have been reported in this patch by local guides — the community already identifies this forest as a priority protection area, and their informal stewardship has been effective.',
        timeline:
          'This site needs light maintenance only. Months 1–3: targeted grass removal. Ongoing: annual monitoring in January.',
        resilienceNote:
          'This patch functions as a cloud forest refugium for moisture-dependent species. Protecting it provides long-term buffer against the regional temperature increases projected for 2030–2050.',
        keySpeciesForImages: ['Quercus skinneri', 'Rhodospatha wendlandii', 'Cynodon dactylon', 'Magnolia guatemalensis'],
        indigenousWisdom:
          "Local community forest guards use the Resplendent Quetzal as a bioindicator — a practice rooted in ancient Maya reverence for this bird as a symbol of forest health. Where Quetzals nest, the canopy is intact. This traditional monitoring method predates and validates modern Remote Sensing assessments of canopy density.",
        equityNote:
          "This forest patch provides water and non-timber forest products to three Q'eqchi' communities with limited economic alternatives. Women in these communities depend on Chamaedorea palm harvesting for income. Protecting this forest directly sustains their livelihoods and prevents forced migration to urban areas — a growing pattern driven by climate-related agricultural failure in the region.",
        generationalImpact: {
          shortTerm: "Within 2 years, targeted grass removal and understory planting will close canopy gaps and increase Quetzal nesting sites. Community monitors will document the first biodiversity baseline using RootNet.",
          mediumTerm: "By 2035, the protected seed trees will have produced thousands of native oak seedlings, naturally expanding the forest edge by an estimated 2-3 hectares. Youth from local communities will be trained as certified forest monitors.",
          longTerm: "By 2050, this refugium will be one of the last intact cloud forest patches in the region, sheltering species displaced by rising temperatures at lower elevations. The community's 25-year monitoring dataset will be an invaluable scientific resource.",
        },
        systemsThinking: {
          biodiversity: "Protecting this intact patch preserves a seed bank and gene pool for dozens of native species — it's a living library that future restoration projects across the region will draw from.",
          adaptation: "Cloud forests regulate regional water cycles. This patch provides dry-season fog drip that accounts for up to 40% of local water supply — critical as droughts intensify.",
          collectiveAction: "The community's existing informal stewardship is formalized and strengthened through RootNet monitoring — transforming tradition into documented, shareable conservation knowledge.",
          technology: "RootNet's species detection validates the community's Quetzal bioindicator method with iNaturalist data — bridging indigenous monitoring with global citizen science networks.",
        },
      },
      health_score: 72,
    },
    {
      lat: 15.55,
      lng: -90.42,
      region_name: 'Alta Verapaz, Guatemala',
      species_detected: [
        { name: 'Imperata cylindrica', commonName: 'Cogon grass', score: 0.95, taxonId: 59001, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/3344/medium.jpg' },
        { name: 'Lantana camara', commonName: 'Lantana', score: 0.89, taxonId: 59234, photoUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/5566/medium.jpg' },
      ],
      restoration_plan: {
        healthScore: 15,
        summary:
          'This area has been heavily degraded by repeated burning and cattle grazing. It is now dominated by invasive cogon grass and lantana with no native canopy trees remaining. Visible soil erosion is occurring on the steeper sections.',
        priorityActions: [
          'Install erosion barriers using cut bamboo stems or stone along slope contours immediately — this cannot wait.',
          'Smother Imperata cylindrica using dense plantings of fast-growing native cover before dry season begins.',
          'Establish a pioneer tree nursery of Trema micrantha and Heliocarpus appendiculatus on-site to supply year-two planting.',
        ],
        toPlant:
          'Pioneer species first: Trema micrantha and Heliocarpus appendiculatus (fast-growing native trees that tolerate degraded soil). In year two: Cedrela odorata and Swietenia macrophylla for structural diversity and long-term value.',
        toRemove:
          'Imperata cylindrica (cogon grass) — allelopathic and fire-adapted, must be smothered not burned. Lantana camara — toxic to livestock and displaces native plants; remove before any planting begins.',
        traditionalKnowledge:
          "Communities in this area traditionally use madre cacao (Gliricidia sepium) as living erosion fences along slope breaks. This technique should be deployed immediately — it's proven, cheap, and the community already knows how to do it.",
        timeline:
          'This is a multi-year restoration. Year 1: stabilize soil and begin pioneer planting. Years 2–3: pioneer canopy establishes. Year 5+: structural diversity begins to return.',
        resilienceNote:
          'Restoring groundcover here is the single highest-impact flood mitigation action for the downstream community. Bare, compacted soil currently channels all rainfall directly into the river as runoff.',
        keySpeciesForImages: ['Trema micrantha', 'Imperata cylindrica', 'Gliricidia sepium', 'Cedrela odorata'],
        indigenousWisdom:
          "The madre cacao (Gliricidia sepium) living fence technique used by local farmers is a centuries-old Maya agroforestry practice. The tree fixes nitrogen, prevents erosion, and provides livestock fodder — a triple benefit that modern agricultural science has only recently validated. This restoration plan centers this indigenous technique as the primary erosion control method rather than importing external solutions.",
        equityNote:
          "This degraded land was historically common grazing ground for subsistence farmers — the most economically vulnerable community members. Repeated burning by commercial interests destroyed their pastoral resource. Restoration here directly restores a shared community asset. Women and elderly residents who cannot travel to distant pastures are disproportionately affected by the degradation. The plan prioritizes their access to restored land.",
        generationalImpact: {
          shortTerm: "Within 1-2 years, erosion barriers and pioneer planting will reduce flood damage to downstream homes by an estimated 50%. The community will see soil stabilization and the first green cover returning to bare slopes.",
          mediumTerm: "By 2035, pioneer trees will form a young canopy supporting early-successional bird and insect communities. The madre cacao living fences will be producing fodder, reducing livestock pressure on remaining natural areas. Community youth will manage the pioneer tree nursery as a sustainable enterprise.",
          longTerm: "By 2050, this site will transition from degraded grassland to young secondary forest — sequestering an estimated 200+ tonnes of CO₂. The watershed it protects will serve the next two generations of the downstream community, maintaining water quality as climate pressures intensify across Central America.",
        },
        systemsThinking: {
          biodiversity: "Pioneer species create the conditions for native forest to return — each tree planted is a future home for dozens of insect, bird, and epiphyte species that were lost when the land was degraded.",
          adaptation: "This is the single highest-impact climate adaptation action for the downstream community. Every hectare of restored groundcover prevents thousands of litres of flood runoff during extreme rain events.",
          collectiveAction: "The on-site pioneer nursery creates a shared community project that builds social cohesion while producing ecological results. Volunteers learn propagation skills they can apply to their own land.",
          technology: "RootNet's before-and-after photo analysis will document this multi-year transformation with scientific rigour — creating a replicable case study for degraded land restoration across the tropics.",
        },
      },
      health_score: 15,
    },
  ];

  for (const r of reports) {
    await pool.query(
      `INSERT INTO reports (lat, lng, region_name, species_detected, restoration_plan, health_score)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [r.lat, r.lng, r.region_name, JSON.stringify(r.species_detected), JSON.stringify(r.restoration_plan), r.health_score]
    );
  }

  console.log(`Seeded ${knowledge.length} knowledge entries and ${reports.length} demo reports.`);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
