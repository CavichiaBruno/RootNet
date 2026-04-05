import express from 'express';
import pool from '../db/index.js';
import { chatAboutReport } from '../services/mistral.js';

const router = express.Router();

// POST /api/chat — Owen chat endpoint
// Body: { reportId: string, messages: [{ role, content }] }
router.post('/', async (req, res) => {
  const { reportId, messages } = req.body;

  if (!reportId || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'reportId and messages are required' });
  }

  // Validate message structure to prevent prompt injection
  const sanitized = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));

  if (sanitized.length === 0) {
    return res.status(400).json({ error: 'No valid messages provided' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT region_name, health_score, species_detected, restoration_plan FROM reports WHERE id = $1',
      [reportId]
    );
    if (!rows.length) return res.status(404).json({ error: 'Report not found' });

    const row = rows[0];
    const plan = row.restoration_plan;

    const context = {
      regionName: row.region_name,
      healthScore: row.health_score,
      summary: plan?.summary || '',
      species: row.species_detected || [],
      plan,
    };

    const reply = await chatAboutReport(context, sanitized);
    res.json({ reply });
  } catch (err) {
    console.error('POST /api/chat error:', err.message);
    res.status(500).json({ error: 'Owen is unavailable right now. Please try again.' });
  }
});

export default router;
