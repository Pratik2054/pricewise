// Shared store metadata
const STORE_META = [
  { key: 'amazon',           name: 'Amazon',           logo: 'AMZ', color: '#FF9900', domain: 'amazon.in'           },
  { key: 'flipkart',         name: 'Flipkart',         logo: 'FK',  color: '#2874F0', domain: 'flipkart.com'        },
  { key: 'croma',            name: 'Croma',            logo: 'CR',  color: '#5BAD02', domain: 'croma.com'           },
  { key: 'reliance digital', name: 'Reliance Digital', logo: 'RD',  color: '#FF0000', domain: 'reliancedigital.in'  },
  { key: 'snapdeal',         name: 'Snapdeal',         logo: 'SD',  color: '#E40046', domain: 'snapdeal.com'        },
  { key: 'meesho',           name: 'Meesho',           logo: 'ME',  color: '#9B2C8D', domain: 'meesho.com'         },
  { key: 'vijay sales',      name: 'Vijay Sales',      logo: 'VS',  color: '#004B93', domain: 'vijaysales.com'      },
  { key: 'myntra',           name: 'Myntra',           logo: 'MY',  color: '#FF3F6C', domain: 'myntra.com'          },
  { key: 'tata cliq',        name: 'Tata CLiQ',        logo: 'TC',  color: '#C92F3E', domain: 'tatacliq.com'        },
  { key: 'shopclues',        name: 'ShopClues',        logo: 'SC',  color: '#F15A29', domain: 'shopclues.com'       },
  { key: 'paytm mall',       name: 'Paytm Mall',       logo: 'PM',  color: '#002970', domain: 'paytmmall.com'       },
  { key: 'jiomart',          name: 'JioMart',          logo: 'JM',  color: '#0073E6', domain: 'jiomart.com'         },
  { key: 'nykaa',            name: 'Nykaa',            logo: 'NK',  color: '#FC2779', domain: 'nykaa.com'           },
  { key: 'pepperfry',        name: 'Pepperfry',        logo: 'PF',  color: '#F05A28', domain: 'pepperfry.com'       },
  { key: 'decathlon',        name: 'Decathlon',        logo: 'DC',  color: '#0082C3', domain: 'decathlon.in'        },
  { key: 'samsung',          name: 'Samsung',          logo: 'SAM', color: '#1428A0', domain: 'samsung.com'         },
  { key: 'apple',            name: 'Apple',            logo: 'APL', color: '#555555', domain: 'apple.com'           },
  { key: 'bigbasket',        name: 'BigBasket',        logo: 'BB',  color: '#84C225', domain: 'bigbasket.com'       },
  { key: 'walmart',          name: 'Walmart',          logo: 'WM',  color: '#0071CE', domain: 'walmart.com'         },
  { key: 'ebay',             name: 'eBay',             logo: 'EB',  color: '#E53238', domain: 'ebay.in'             },
];

// Build favicon URL from a product link's domain (most reliable method)
function faviconFromUrl(productUrl) {
  if (!productUrl) return null;
  try {
    const hostname = new URL(productUrl).hostname.replace(/^www\./, '');
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`;
  } catch {
    return null;
  }
}

function getStoreMeta(rawName, productUrl) {
  if (!rawName) return { name: 'Unknown', logo: 'UN', color: '#6B7280', favicon: null };
  const lower = rawName.toLowerCase().replace(/\.in$/, '').replace(/\.com$/, '').trim();
  const match = STORE_META.find((s) => lower.includes(s.key));

  if (match) {
    return {
      name: match.name,
      logo: match.logo,
      color: match.color,
      favicon: faviconFromUrl(productUrl) || `https://www.google.com/s2/favicons?domain=${match.domain}&sz=64`,
    };
  }

  // Unknown store — generate initials
  const clean = rawName.replace(/\.(in|com|net|org)$/i, '').trim();
  return {
    name: clean,
    logo: clean.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'STR',
    color: '#6B7280',
    favicon: faviconFromUrl(productUrl),
  };
}

// Rejects: null, '#', non-http(s), and Google search/shopping redirect URLs
function sanitizeUrl(url) {
  if (!url || url === '#') return null;
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    // Block Google search/shopping redirects — these are not product pages
    if (u.hostname.includes('google.') && (u.searchParams.has('prds') || u.pathname === '/search')) return null;
    return url;
  } catch {
    return null;
  }
}

// Jaccard word-set similarity between two strings
function titleSimilarity(a, b) {
  const words = (s) => new Set(s.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  const sa = words(a);
  const sb = words(b);
  let inter = 0;
  sa.forEach((w) => { if (sb.has(w)) inter++; });
  return inter / (sa.size + sb.size - inter);
}

// Group flat listing array into product groups
function groupListings(listings) {
  const groups = [];

  for (const item of listings) {
    const price = item.price;
    if (!price || price <= 0 || !item.title) continue;

    const meta = getStoreMeta(item.source, item.url);
    const storeEntry = {
      store: meta.name,
      logo: meta.logo,
      color: meta.color,
      favicon: meta.favicon,
      price,
      original_price: item.original_price || price,
      discount: item.discount || 0,
      rating: parseFloat(item.rating) || 0,
      reviews: parseInt(item.reviews, 10) || 0,
      url: sanitizeUrl(item.url),
      in_stock: item.in_stock !== false,
      delivery_days: item.delivery_days || Math.floor(Math.random() * 4) + 1,
    };

    const match = groups.find((g) => titleSimilarity(g.name, item.title) >= 0.55);
    if (match) {
      const duplicate = match.stores.find((s) => s.store === meta.name);
      if (!duplicate) match.stores.push(storeEntry);
      else if (storeEntry.price < duplicate.price) Object.assign(duplicate, storeEntry);
      if (!match.image && item.image) match.image = item.image;
    } else {
      groups.push({
        id: `real-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: item.title,
        image: item.image || '',
        category: item.category || 'General',
        brand: item.brand || item.title.split(' ')[0],
        _serpapi_immersive_url: item._serpapi_immersive_url || null,
        stores: [storeEntry],
      });
    }
  }

  groups.forEach((g) => g.stores.sort((a, b) => a.price - b.price));
  return groups.filter((g) => g.stores.length > 0);
}

module.exports = { getStoreMeta, sanitizeUrl, titleSimilarity, groupListings };
