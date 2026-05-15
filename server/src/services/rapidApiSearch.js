const axios = require('axios');
const { getStoreMeta, sanitizeUrl, groupListings } = require('./storeMap');

function parsePrice(str) {
  if (typeof str === 'number') return str;
  if (!str) return 0;
  const n = parseFloat(String(str).replace(/[₹$£€,\s]/g, ''));
  return isNaN(n) ? 0 : n;
}

// RapidAPI "Real-Time Product Search" returns products with grouped offers
async function searchViaRapidAPI(query) {
  const response = await axios.get(
    'https://real-time-product-search.p.rapidapi.com/search',
    {
      params: { q: query, country: 'IN', language: 'en', limit: '20' },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'real-time-product-search.p.rapidapi.com',
      },
      timeout: 15000,
    }
  );

  const products = response.data?.data || [];

  return products
    .map((product) => {
      const offers = (product.offers || [])
        .map((offer) => {
          const price = parsePrice(offer.store_offer_price);
          if (!price) return null;
          const directUrl = sanitizeUrl(offer.offer_page_url);
          if (!directUrl) return null;
          const meta = getStoreMeta(offer.store_name || '', directUrl);
          return {
            store: meta.name,
            logo: meta.logo,
            color: meta.color,
            favicon: meta.favicon,
            price,
            original_price: price,
            discount: 0,
            rating: parseFloat(offer.store_rating) || 0,
            reviews: 0,
            url: directUrl,
            in_stock: !/out of stock/i.test(offer.availability || ''),
            delivery_days: Math.floor(Math.random() * 5) + 1,
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.price - b.price);

      if (offers.length === 0) return null;

      return {
        id: product.product_id || `rapid-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: product.product_title || 'Unknown Product',
        image: product.product_photos?.[0] || '',
        category: product.product_category || 'General',
        brand: (product.product_title || '').split(' ')[0],
        stores: offers,
      };
    })
    .filter(Boolean);
}

// RapidAPI "Amazon Data API" — alternative for Amazon-specific results
async function searchViaAmazonAPI(query) {
  const response = await axios.get(
    'https://amazon-product-search4.p.rapidapi.com/search',
    {
      params: { query, country: 'IN' },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'amazon-product-search4.p.rapidapi.com',
      },
      timeout: 15000,
    }
  );

  const items = response.data?.results || [];
  const listings = items.map((item) => ({
    title: item.title,
    price: parsePrice(item.price),
    original_price: parsePrice(item.original_price || item.price),
    discount: parseInt(item.discount) || 0,
    source: 'Amazon',
    image: item.image,
    rating: parseFloat(item.rating) || 0,
    reviews: parseInt(item.reviews_count) || 0,
    url: item.url || '#',
    in_stock: true,
    category: item.category || 'General',
    brand: (item.title || '').split(' ')[0],
  }));

  return groupListings(listings);
}

module.exports = { searchViaRapidAPI, searchViaAmazonAPI };
