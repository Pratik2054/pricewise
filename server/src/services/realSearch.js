const { searchViaSerpAPI } = require('./serpApiSearch');
const { searchViaRapidAPI } = require('./rapidApiSearch');
const { searchMock } = require('./mockData');

// In-memory cache — avoids burning free-tier API quota on repeated queries
const cache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getCached(query) {
  const entry = cache.get(query.toLowerCase());
  if (entry && Date.now() - entry.ts < CACHE_TTL_MS) return entry.data;
  cache.delete(query.toLowerCase());
  return null;
}

function setCached(query, data) {
  cache.set(query.toLowerCase(), { data, ts: Date.now() });
  if (cache.size > 200) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}

async function tryAPI(name, fn) {
  try {
    const results = await fn();
    if (results && results.length > 0) {
      console.log(`[Search] "${name}" returned ${results.length} products`);
      return results;
    }
    console.warn(`[Search] "${name}" returned 0 results`);
  } catch (err) {
    console.warn(`[Search] "${name}" failed: ${err.message}`);
  }
  return null;
}

async function realSearch(query) {
  const cached = getCached(query);
  if (cached) {
    console.log(`[Search] Cache hit for "${query}"`);
    return cached;
  }

  let results = null;

  // Try APIs in priority order — whichever key is configured
  if (process.env.SERPAPI_KEY) {
    results = await tryAPI('SerpAPI', () => searchViaSerpAPI(query));
  }

  if (!results && process.env.RAPIDAPI_KEY) {
    results = await tryAPI('RapidAPI', () => searchViaRapidAPI(query));
  }

  // Last resort: mock data
  if (!results || results.length === 0) {
    console.warn(`[Search] No API configured or returned results — using mock data for "${query}"`);
    results = searchMock(query);
  }

  if (results && results.length > 0) {
    setCached(query, results);
  }

  return results || [];
}

module.exports = { realSearch };
