/**
 * Fallback data used when MySQL is unavailable (e.g. local dev without Docker).
 * Structure mirrors what queries.js returns from the DB.
 */

const STORES = {
  Amazon:          { logo: 'AMZ', color: '#FF9900' },
  Flipkart:        { logo: 'FK',  color: '#2874F0' },
  Snapdeal:        { logo: 'SD',  color: '#E40046' },
  Croma:           { logo: 'CR',  color: '#5BAD02' },
  'Reliance Digital': { logo: 'RD', color: '#FF0000' },
  Meesho:          { logo: 'ME',  color: '#9B2C8D' },
  'Vijay Sales':   { logo: 'VS',  color: '#004B93' },
  Myntra:          { logo: 'MY',  color: '#FF3F6C' },
};

function makeStore(store, price, originalPrice, discount, rating, reviews, urlQuery, inStock, deliveryDays) {
  return {
    store,
    logo: STORES[store]?.logo || store.slice(0, 3).toUpperCase(),
    color: STORES[store]?.color || '#6B7280',
    price,
    original_price: originalPrice,
    discount,
    rating,
    reviews,
    url: `https://www.${store.toLowerCase().replace(/\s+/g, '')}.com/search?q=${encodeURIComponent(urlQuery)}`,
    in_stock: inStock,
    delivery_days: deliveryDays,
  };
}

const PRODUCTS = [
  {
    id: 1, keywords: ['iphone', 'iphone 15', 'apple iphone'],
    name: 'Apple iPhone 15 (128GB) - Black',
    image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-black?wid=400&fmt=p-jpg',
    category: 'Smartphones', brand: 'Apple',
    stores: [
      makeStore('Amazon', 72999, 79900, 9, 4.5, 3847, 'iphone 15', true, 2),
      makeStore('Flipkart', 71999, 79900, 10, 4.4, 5201, 'iphone 15', true, 1),
      makeStore('Croma', 73999, 79900, 7, 4.3, 1203, 'iphone 15', true, 3),
      makeStore('Reliance Digital', 74999, 79900, 6, 4.3, 987, 'iphone 15', false, 5),
      makeStore('Vijay Sales', 72499, 79900, 9, 4.2, 456, 'iphone 15', true, 4),
    ],
  },
  {
    id: 2, keywords: ['samsung', 'samsung s23', 'galaxy s23'],
    name: 'Samsung Galaxy S23 (128GB) - Phantom Black',
    image: 'https://images.samsung.com/in/smartphones/galaxy-s23/images/galaxy-s23-highlights-color-phantom-black.jpg',
    category: 'Smartphones', brand: 'Samsung',
    stores: [
      makeStore('Amazon', 54999, 74999, 27, 4.4, 6732, 'samsung galaxy s23', true, 2),
      makeStore('Flipkart', 52999, 74999, 29, 4.3, 8901, 'samsung s23', true, 1),
      makeStore('Croma', 55999, 74999, 25, 4.2, 2341, 'samsung s23', true, 3),
      makeStore('Reliance Digital', 56499, 74999, 25, 4.1, 1876, 'samsung s23', true, 5),
      makeStore('Snapdeal', 53499, 74999, 29, 4.0, 3210, 'samsung s23', true, 6),
    ],
  },
  {
    id: 3, keywords: ['macbook', 'macbook pro', 'apple macbook'],
    name: 'Apple MacBook Pro 14" M3 (2023) - Space Gray',
    image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp14-spacegray-select-202310?wid=400&fmt=jpeg',
    category: 'Laptops', brand: 'Apple',
    stores: [
      makeStore('Amazon', 168900, 199900, 15, 4.8, 1243, 'macbook pro 14 m3', true, 2),
      makeStore('Flipkart', 169900, 199900, 15, 4.7, 987, 'macbook pro m3', true, 3),
      makeStore('Croma', 171900, 199900, 14, 4.6, 543, 'macbook pro 14', true, 2),
      makeStore('Reliance Digital', 172900, 199900, 13, 4.6, 432, 'macbook pro 14', false, 7),
      makeStore('Vijay Sales', 170900, 199900, 14, 4.5, 321, 'macbook pro', true, 4),
    ],
  },
  {
    id: 4, keywords: ['sony', 'sony headphones', 'wh1000xm5', 'headphones'],
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    image: 'https://www.sony.co.in/image/5d02da5df552836db894cead8a68f764?fmt=pjpeg&wid=330&bgcolor=FFFFFF',
    category: 'Headphones', brand: 'Sony',
    stores: [
      makeStore('Amazon', 24990, 34990, 29, 4.7, 12430, 'sony wh1000xm5', true, 1),
      makeStore('Flipkart', 23999, 34990, 31, 4.6, 9870, 'sony wh1000xm5', true, 2),
      makeStore('Croma', 25990, 34990, 26, 4.5, 4321, 'sony wh1000xm5', true, 3),
      makeStore('Reliance Digital', 26490, 34990, 24, 4.5, 3210, 'sony wh1000xm5', true, 5),
      makeStore('Vijay Sales', 24490, 34990, 30, 4.4, 1876, 'sony wh1000xm5', true, 4),
      makeStore('Snapdeal', 22999, 34990, 34, 4.2, 5432, 'sony wh1000xm5', true, 7),
    ],
  },
  {
    id: 5, keywords: ['samsung tv', 'samsung qled', 'tv', 'television'],
    name: 'Samsung 55" 4K QLED Smart TV (2023)',
    image: 'https://images.samsung.com/in/tvs/qled-tv/q80c/2023/images/q80c-highlights-kv-1440x810.jpg',
    category: 'TVs', brand: 'Samsung',
    stores: [
      makeStore('Amazon', 64990, 99990, 35, 4.4, 5678, 'samsung 55 4k qled tv', true, 5),
      makeStore('Flipkart', 62990, 99990, 37, 4.3, 7890, 'samsung 55 qled tv', true, 7),
      makeStore('Croma', 65990, 99990, 34, 4.4, 2345, 'samsung 55 qled', true, 5),
      makeStore('Reliance Digital', 66990, 99990, 33, 4.3, 1876, 'samsung 55 qled', true, 7),
      makeStore('Vijay Sales', 63490, 99990, 37, 4.2, 987, 'samsung 55 qled', true, 6),
    ],
  },
  {
    id: 6, keywords: ['nike', 'nike shoes', 'nike air max', 'shoes', 'sneakers'],
    name: 'Nike Air Max 270 Running Shoes',
    image: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/skwgyqrbfzhu6uyeh0gg/air-max-270-shoes-V4RF4f.png',
    category: 'Footwear', brand: 'Nike',
    stores: [
      makeStore('Amazon', 7495, 11995, 37, 4.3, 23450, 'nike air max 270', true, 2),
      makeStore('Flipkart', 6999, 11995, 42, 4.2, 34560, 'nike air max 270', true, 1),
      makeStore('Myntra', 7195, 11995, 40, 4.4, 45670, 'nike air max', true, 3),
      makeStore('Meesho', 5999, 11995, 50, 3.9, 12340, 'nike air max', true, 7),
      makeStore('Snapdeal', 6499, 11995, 46, 4.0, 8760, 'nike air max', true, 6),
    ],
  },
  {
    id: 7, keywords: ['washing machine', 'whirlpool', 'front load', 'washer'],
    name: 'Whirlpool 7 Kg 5 Star Front Load Washing Machine',
    image: 'https://rukminim1.flixcart.com/image/416/416/xif0q/washing-machine-new/g/g/g/-original-imaghzgzabzjzsma.jpeg',
    category: 'Home Appliances', brand: 'Whirlpool',
    stores: [
      makeStore('Amazon', 28990, 42000, 31, 4.2, 6790, 'whirlpool 7kg front load', true, 5),
      makeStore('Flipkart', 27990, 42000, 33, 4.1, 9870, 'whirlpool 7kg front load', true, 7),
      makeStore('Croma', 29990, 42000, 29, 4.2, 3450, 'whirlpool front load', true, 5),
      makeStore('Reliance Digital', 30490, 42000, 27, 4.1, 2340, 'whirlpool washing machine', false, 10),
    ],
  },
  {
    id: 8, keywords: ['refrigerator', 'fridge', 'bosch', 'double door'],
    name: 'Bosch 364L 3 Star Double Door Refrigerator',
    image: 'https://media.bosch-home.in/media/Images/boschIndia/range/refrigerators/Double_Door/KDN43VL30I/KDN43VL30I-01.jpg',
    category: 'Home Appliances', brand: 'Bosch',
    stores: [
      makeStore('Amazon', 39990, 56990, 30, 4.3, 4560, 'bosch double door refrigerator', true, 7),
      makeStore('Flipkart', 38499, 56990, 32, 4.2, 6780, 'bosch double door refrigerator', true, 7),
      makeStore('Croma', 40990, 56990, 28, 4.3, 2340, 'bosch refrigerator', true, 5),
      makeStore('Reliance Digital', 41490, 56990, 27, 4.2, 1876, 'bosch refrigerator', true, 10),
    ],
  },
  {
    id: 9, keywords: ['laptop', 'hp laptop', 'hp pavilion', 'gaming laptop'],
    name: 'HP Pavilion 15 Gaming Laptop (Intel i5, 16GB RAM, 512GB SSD)',
    image: 'https://ssl-product-images.www8-hp.com/digmedialib/prodimg/knivel/c08213780.png',
    category: 'Laptops', brand: 'HP',
    stores: [
      makeStore('Amazon', 52990, 71990, 26, 4.2, 3450, 'hp pavilion gaming laptop', true, 3),
      makeStore('Flipkart', 49999, 71990, 31, 4.1, 5670, 'hp pavilion gaming laptop', true, 3),
      makeStore('Croma', 53990, 71990, 25, 4.1, 1230, 'hp pavilion gaming', true, 5),
      makeStore('Vijay Sales', 51490, 71990, 28, 4.0, 876, 'hp pavilion gaming', true, 6),
      makeStore('Snapdeal', 48999, 71990, 32, 3.9, 4320, 'hp pavilion gaming laptop', true, 8),
    ],
  },
  {
    id: 10, keywords: ['airpods', 'airpods pro', 'apple airpods', 'earbuds'],
    name: 'Apple AirPods Pro (2nd Generation) with MagSafe Case',
    image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MQD83?wid=400&fmt=jpeg',
    category: 'Earphones', brand: 'Apple',
    stores: [
      makeStore('Amazon', 22999, 24900, 8, 4.7, 8976, 'airpods pro 2nd gen', true, 1),
      makeStore('Flipkart', 22499, 24900, 10, 4.6, 12340, 'airpods pro 2nd gen', true, 2),
      makeStore('Croma', 23499, 24900, 6, 4.6, 4560, 'airpods pro', true, 3),
      makeStore('Reliance Digital', 23999, 24900, 4, 4.5, 3210, 'airpods pro', true, 5),
    ],
  },
];

function searchMock(query) {
  const q = query.toLowerCase().trim();
  const words = q.split(/\s+/);

  const scored = PRODUCTS.map((product) => {
    let score = 0;
    for (const kw of product.keywords) {
      if (q === kw) score += 100;
      else if (kw.includes(q) || q.includes(kw)) score += 50;
      else {
        const kwWords = kw.split(' ');
        words.forEach((w) => {
          if (kwWords.some((k) => k.includes(w) || w.includes(k))) score += 10;
        });
      }
    }
    words.forEach((w) => {
      if (product.name.toLowerCase().includes(w)) score += 5;
      if (product.brand.toLowerCase().includes(w)) score += 20;
      if (product.category.toLowerCase().includes(w)) score += 10;
    });
    return { score, product };
  });

  return scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ product }) => product);
}

module.exports = { searchMock };
