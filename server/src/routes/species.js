import express from 'express';
import { searchSpeciesInfo } from '../services/tavily.js';

const router = express.Router();

// GET /api/species-search?q=species+name
router.get('/', async (req, res) => {
  const { q } = req.query;
  if (!q || typeof q !== 'string' || q.trim().length === 0) {
    return res.status(400).json({ error: 'q parameter required' });
  }
  const name = q.trim().slice(0, 150);
  try {
    const results = await searchSpeciesInfo(name);
    res.json({ results });
  } catch (err) {
    console.error('GET /api/species-search error:', err.message);
    res.status(500).json({ error: 'Species search unavailable' });
  }
});

export default router;
