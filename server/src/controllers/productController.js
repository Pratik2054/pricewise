const { realSearch } = require('../services/realSearch');
const { logSearch, getPopularSearches } = require('../db/queries');

async function search(req, res) {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({ error: 'Search query must be at least 2 characters' });
  }

  const query = q.trim();

  try {
    const results = await realSearch(query);
    // Log to DB non-blocking (fails silently if DB is down)
    logSearch(query, results.length).catch(() => {});

    return res.json({ query, count: results.length, results });
  } catch (err) {
    console.error('Search error:', err);
    return res.status(500).json({ error: 'Search failed. Please try again.' });
  }
}

async function popularSearches(req, res) {
  try {
    const searches = await getPopularSearches();
    res.json(searches);
  } catch {
    res.json([]);
  }
}

module.exports = { search, popularSearches };
