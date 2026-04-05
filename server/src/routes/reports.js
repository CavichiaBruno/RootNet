import express from 'express';
import multer from 'multer';
import pool from '../db/index.js';
import { identifySpecies } from '../services/inaturalist.js';
import { getHistoricalSpecies } from '../services/gbif.js';
import { reverseGeocode } from '../services/geocoding.js';
import { analyzeImageWithPixtral, generateRestorationPlan } from '../services/mistral.js';
import { fetchSpeciesImages, searchInvasiveAlerts } from '../services/tavily.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// POST /api/reports — submit a new ecosystem report
router.post('/', upload.single('photo'), async (req, res) => {
  const { lat, lng } = req.body;

  if (!lat || !lng) {
    return res.status(400).json({ error: 'lat and lng are required' });
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (
    isNaN(latitude) ||
    isNaN(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({ error: 'Invalid coordinates' });
  }

  try {
    // Run geocoding, GBIF, iNaturalist observations, and Pixtral vision in parallel
    // iNaturalist uses the open observations-by-location endpoint (no auth needed)
    const [geoResult, historicalSpecies, detectedSpecies, imageAnalysis] = await Promise.all([
      reverseGeocode(latitude, longitude),
      getHistoricalSpecies(latitude, longitude),
      identifySpecies(latitude, longitude).catch((e) => {
        console.warn('iNaturalist observations failed (non-fatal):', e.message);
        return [];
      }),
      req.file
        ? analyzeImageWithPixtral(req.file.buffer, req.file.mimetype).catch((e) => {
            console.warn('Pixtral analysis failed (non-fatal):', e.message);
            return null;
          })
        : Promise.resolve(null),
    ]);

    if (imageAnalysis) {
      console.log('Pixtral vision analysis:', imageAnalysis.slice(0, 120), '...');
    }

    // Query local knowledge within ~1.5 degrees of the report location
    const { rows: knowledgeRows } = await pool.query(
      `SELECT knowledge_type, description, contributed_by
       FROM local_knowledge
       WHERE ABS(lat_center - $1) < 1.5 AND ABS(lng_center - $2) < 1.5
       LIMIT 5`,
      [latitude, longitude]
    );

    const { plan, planSources, healthScoreConfidence, verificationStatus } = await generateRestorationPlan({
      regionName: geoResult.display_name,
      lat: latitude,
      lng: longitude,
      detectedSpecies,
      historicalSpecies,
      localKnowledge: knowledgeRows,
      imageAnalysis,
    });

    // Build gallery from all iNaturalist-detected species that have a photo
    const speciesImages = detectedSpecies
      .filter((s) => s.photoUrl)
      .map((s) => ({ name: s.name, commonName: s.commonName, imageUrl: s.photoUrl }));

    const planWithImages = { ...plan, speciesImages };

    const { rows } = await pool.query(
      `INSERT INTO reports (
        lat, lng, region_name, species_detected, restoration_plan, health_score,
        plan_sources, health_score_confidence, verification_status, last_verified_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       RETURNING *`,
      [
        latitude,
        longitude,
        geoResult.display_name,
        JSON.stringify(detectedSpecies),
        JSON.stringify(planWithImages),
        planWithImages.healthScore,
        JSON.stringify(planSources || []),
        healthScoreConfidence || 50,
        JSON.stringify(verificationStatus || []),
      ]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/reports error:', err.message);
    res.status(500).json({ error: 'Failed to generate report. Please try again.' });
  }
});

// GET /api/reports — list all reports (for map view)
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, lat, lng, health_score, region_name, submitted_at,
              COALESCE(jsonb_array_length(species_detected), 0) AS species_count
       FROM reports
       ORDER BY submitted_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/reports error:', err.message);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// GET /api/reports/:id — full report detail
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM reports WHERE id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Report not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /api/reports/:id error:', err.message);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// POST /api/reports/:id/regenerate — re-generate restoration plan for an existing report
router.post('/:id/regenerate', async (req, res) => {
  try {
    const { rows: reportRows } = await pool.query('SELECT * FROM reports WHERE id = $1', [req.params.id]);
    if (!reportRows.length) return res.status(404).json({ error: 'Report not found' });
    const report = reportRows[0];

    const detectedSpecies = report.species_detected || [];
    const historicalSpecies = await getHistoricalSpecies(report.lat, report.lng).catch(() => []);

    const { rows: knowledgeRows } = await pool.query(
      `SELECT knowledge_type, description, contributed_by
       FROM local_knowledge
       WHERE ABS(lat_center - $1) < 1.5 AND ABS(lng_center - $2) < 1.5
       LIMIT 5`,
      [report.lat, report.lng]
    );

    const { plan, planSources, healthScoreConfidence, verificationStatus } = await generateRestorationPlan({
      regionName: report.region_name,
      lat: report.lat,
      lng: report.lng,
      detectedSpecies,
      historicalSpecies,
      localKnowledge: knowledgeRows,
      imageAnalysis: null,
    });

    const speciesImages = detectedSpecies
      .filter((s) => s.photoUrl)
      .map((s) => ({ name: s.name, commonName: s.commonName, imageUrl: s.photoUrl }));

    const planWithImages = { ...plan, speciesImages };

    const { rows } = await pool.query(
      `UPDATE reports SET
        restoration_plan = $1,
        health_score = $2,
        plan_sources = $3,
        health_score_confidence = $4,
        verification_status = $5,
        last_verified_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        JSON.stringify(planWithImages),
        planWithImages.healthScore,
        JSON.stringify(planSources || []),
        healthScoreConfidence || 50,
        JSON.stringify(verificationStatus || []),
        req.params.id,
      ]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error('POST /api/reports/:id/regenerate error:', err.message);
    res.status(500).json({ error: 'Failed to regenerate plan. Please try again.' });
  }
});

// GET /api/reports/:id/alerts — real-time invasive and ecosystem alerts for a report region
router.get('/:id/alerts', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT region_name FROM reports WHERE id = $1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Report not found' });
    const alerts = await searchInvasiveAlerts(rows[0].region_name);
    res.json(alerts);
  } catch (err) {
    console.error('GET /api/reports/:id/alerts error:', err.message);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// GET /api/reports/:id/actions — list logged actions for a report
router.get('/:id/actions', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, action_type, notes, completed_at
       FROM restoration_actions
       WHERE report_id = $1
       ORDER BY completed_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/reports/:id/actions error:', err.message);
    res.status(500).json({ error: 'Failed to fetch actions' });
  }
});

// POST /api/reports/:id/actions — log a restoration action taken
router.post('/:id/actions', async (req, res) => {
  const { action_type, notes } = req.body;

  if (!action_type) {
    return res.status(400).json({ error: 'action_type is required' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO restoration_actions (report_id, action_type, notes)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.params.id, action_type, notes || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/reports/:id/actions error:', err.message);
    res.status(500).json({ error: 'Failed to log action' });
  }
});

export default router;
