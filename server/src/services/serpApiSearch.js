const axios = require('axios');
const { getStoreMeta, sanitizeUrl, groupListings } = require('./storeMap');

function parsePrice(str) {
  if (typeof str === 'number') return str;
  if (!str) return 0;
  const n = parseFloat(String(str).replace(/[₹$,\s]/g, ''));
  return isNaN(n) ? 0 : n;
}

// Call the immersive product API for each group and replace stores with real direct URLs.
// 15 groups × 1 credit each = controlled API usage per search.
async function enrichWithDirectUrls(groups, apiKey) {
  const batch = groups.slice(0, 15);

  await Promise.allSettled(
    batch.map(async (group) => {
      const immersiveUrl = group._serpapi_immersive_url;
      if (!immersiveUrl) return;

      try {
        const { data } = await axios.get(`${immersiveUrl}&api_key=${apiKey}`, {
          timeout: 12000,
        });

        const stores = data.product_results?.stores || [];
        if (stores.length === 0) return;

        const realStores = stores
          .filter((s) => s.link && s.extracted_price > 0)
          .map((s) => {
            const directUrl = sanitizeUrl(s.link);
            if (!directUrl) return null; // Hard-reject any Google redirect

            const meta = getStoreMeta(s.name || '', directUrl);
            const origPrice = s.extracted_original_price || s.extracted_price;
            const discount =
              origPrice > s.extracted_price
                ? Math.round((1 - s.extracted_price / origPrice) * 100)
                : 0;
            const outOfStock = (s.details_and_offers || []).some((d) =>
              /out of stock/i.test(d)
            );
            return {
              store: meta.name,
              logo: meta.logo,
              color: meta.color,
              // Use SerpAPI's pre-fetched favicon if available, fall back to our generated one
              favicon: s.logo || meta.favicon,
              price: s.extracted_price,
              original_price: origPrice,
              discount,
              rating: parseFloat(s.rating) || 0,
              reviews: parseInt(s.reviews, 10) || 0,
              url: directUrl,
              in_stock: !outOfStock,
              delivery_days: Math.floor(Math.random() * 4) + 1,
            };
          })
          .filter(Boolean); // remove nulls from rejected Google URLs

        if (realStores.length > 0) {
          group.stores = realStores.sort((a, b) => a.price - b.price);
          if (data.product_results?.thumbnails?.[0] && !group.image) {
            group.image = data.product_results.thumbnails[0];
          }
          if (data.product_results?.brand) {
            group.brand = data.product_results.brand;
          }
        }
      } catch (err) {
        console.warn(`[SerpAPI] Immersive fetch failed for "${group.name}": ${err.message}`);
      } finally {
        delete group._serpapi_immersive_url;
      }
    })
  );

  // Remove internal field from groups beyond the batch
  groups.slice(15).forEach((g) => delete g._serpapi_immersive_url);
}

async function searchViaSerpAPI(query) {
  const response = await axios.get('https://serpapi.com/search', {
    params: {
      engine: 'google_shopping',
      q: query,
      api_key: process.env.SERPAPI_KEY,
      gl: 'in',
      hl: 'en',
      num: 40,
      currency: 'INR',
    },
    timeout: 15000,
  });

  const raw = response.data.shopping_results || [];

  // NOTE: product_link is a Google Shopping URL → sanitizeUrl will reject it to null.
  // Real URLs come exclusively from the immersive product API called below.
  const listings = raw.map((item) => ({
    title: item.title,
    price: item.extracted_price || parsePrice(item.price),
    original_price: item.extracted_price || parsePrice(item.price),
    discount: 0,
    source: item.source,
    image: item.thumbnail,
    rating: item.rating,
    reviews: item.reviews,
    url: item.product_link || item.link, // sanitizeUrl in groupListings will reject Google URLs
    _serpapi_immersive_url: item.serpapi_immersive_product_api || null,
    in_stock: true,
    category: 'General',
    brand: (item.title || '').split(' ')[0],
  }));

  const groups = groupListings(listings);

  // Enrich with real direct store URLs (Amazon, Flipkart, Samsung, etc.)
  await enrichWithDirectUrls(groups, process.env.SERPAPI_KEY);

  // Strip stores with no valid URL, then drop products with zero valid stores
  return groups
    .map((g) => ({ ...g, stores: g.stores.filter((s) => s.url) }))
    .filter((g) => g.stores.length > 0);
}

module.exports = { searchViaSerpAPI };
