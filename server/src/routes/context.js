import express from 'express';
import {
  searchIndigenousKnowledge,
  searchEquityData,
  searchRestorationSuccessStories,
  fetchIndigenousImages,
} from '../services/tavily.js';

const router = express.Router();

// GET /api/context?region=...
// Returns grounded indigenous knowledge, equity data, and success stories for a region
router.get('/', async (req, res) => {
  const { region } = req.query;
  if (!region || typeof region !== 'string') {
    return res.status(400).json({ error: 'region query parameter is required' });
  }

  const regionName = region.slice(0, 200);

  try {
    const [indigenous, equity, stories, indigenousImages] = await Promise.all([
      searchIndigenousKnowledge(regionName).catch(() => ({ answer: null, sources: [], images: [] })),
      searchEquityData(regionName).catch(() => ({ answer: null, sources: [], images: [] })),
      searchRestorationSuccessStories(regionName).catch(() => ({ answer: null, sources: [], images: [] })),
      fetchIndigenousImages(regionName).catch(() => []),
    ]);

    res.json({ indigenous, equity, stories, indigenousImages });
  } catch (err) {
    console.error('GET /api/context error:', err.message);
    res.status(500).json({ error: 'Failed to fetch context data' });
  }
});

export default router;
