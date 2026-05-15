USE compareprices;

INSERT IGNORE INTO stores (name, logo, color, base_url) VALUES
  ('Amazon', 'AMZ', '#FF9900', 'https://www.amazon.in'),
  ('Flipkart', 'FK', '#2874F0', 'https://www.flipkart.com'),
  ('Snapdeal', 'SD', '#E40046', 'https://www.snapdeal.com'),
  ('Croma', 'CR', '#5BAD02', 'https://www.croma.com'),
  ('Reliance Digital', 'RD', '#FF0000', 'https://www.reliancedigital.in'),
  ('Meesho', 'ME', '#9B2C8D', 'https://www.meesho.com'),
  ('Vijay Sales', 'VS', '#004B93', 'https://www.vijaysales.com'),
  ('Myntra', 'MY', '#FF3F6C', 'https://www.myntra.com');

-- Products
INSERT INTO products (name, image, category, brand) VALUES
  ('Apple iPhone 15 (128GB) - Black', 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-black?wid=5120&hei=2880&fmt=p-jpg', 'Smartphones', 'Apple'),
  ('Samsung Galaxy S23 (128GB) - Phantom Black', 'https://images.samsung.com/in/smartphones/galaxy-s23/images/galaxy-s23-highlights-color-phantom-black.jpg', 'Smartphones', 'Samsung'),
  ('Apple MacBook Pro 14" M3 (2023) - Space Gray', 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp14-spacegray-select-202310?wid=904&hei=840&fmt=jpeg', 'Laptops', 'Apple'),
  ('Sony WH-1000XM5 Wireless Noise Cancelling Headphones', 'https://www.sony.co.in/image/5d02da5df552836db894cead8a68f764?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF', 'Headphones', 'Sony'),
  ('Samsung 55" 4K QLED Smart TV (2023)', 'https://images.samsung.com/in/tvs/qled-tv/q80c/2023/images/q80c-highlights-kv-1440x810.jpg', 'TVs', 'Samsung'),
  ('Nike Air Max 270 Running Shoes', 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/skwgyqrbfzhu6uyeh0gg/air-max-270-shoes-V4RF4f.png', 'Footwear', 'Nike'),
  ('Whirlpool 7 Kg 5 Star Front Load Washing Machine', 'https://rukminim1.flixcart.com/image/416/416/xif0q/washing-machine-new/g/g/g/-original-imaghzgzabzjzsma.jpeg', 'Home Appliances', 'Whirlpool'),
  ('Bosch 364L 3 Star Double Door Refrigerator', 'https://media.bosch-home.in/media/Images/boschIndia/range/refrigerators/Double_Door/KDN43VL30I/KDN43VL30I-01.jpg', 'Home Appliances', 'Bosch'),
  ('HP Pavilion 15 Gaming Laptop (Intel i5, 16GB RAM, 512GB SSD)', 'https://ssl-product-images.www8-hp.com/digmedialib/prodimg/knivel/c08213780.png', 'Laptops', 'HP'),
  ('Apple AirPods Pro (2nd Generation) with MagSafe Case', 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MQD83?wid=1144&hei=1144&fmt=jpeg', 'Earphones', 'Apple');

-- Keywords
INSERT INTO product_keywords (product_id, keyword) VALUES
  (1, 'iphone 15'), (1, 'iphone15'), (1, 'apple iphone 15'), (1, 'iphone'),
  (2, 'samsung s23'), (2, 'galaxy s23'), (2, 'samsung galaxy s23'), (2, 'samsung'),
  (3, 'macbook pro'), (3, 'macbook'), (3, 'apple macbook'), (3, 'macbook pro 14'),
  (4, 'sony wh1000xm5'), (4, 'wh-1000xm5'), (4, 'sony headphones'), (4, 'sony wh 1000'),
  (5, 'samsung tv'), (5, 'samsung 55 tv'), (5, 'samsung qled'), (5, 'samsung 55 inch'),
  (6, 'nike shoes'), (6, 'nike air max'), (6, 'nike sneakers'), (6, 'nike running'),
  (7, 'whirlpool washing machine'), (7, 'washing machine'), (7, 'front load'), (7, 'whirlpool 7kg'),
  (8, 'bosch refrigerator'), (8, 'refrigerator'), (8, 'fridge'), (8, 'double door fridge'),
  (9, 'laptop'), (9, 'hp laptop'), (9, 'hp pavilion'), (9, 'gaming laptop'),
  (10, 'airpods pro'), (10, 'apple airpods'), (10, 'airpods'), (10, 'airpods 3');

-- Prices (product_id, store_id, price, original_price, discount, rating, reviews, url, in_stock, delivery_days)
-- iPhone 15 (product 1)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (1, 1, 72999, 79900, 9, 4.5, 3847, 'https://www.amazon.in/s?k=iphone+15', TRUE, 2),
  (1, 2, 71999, 79900, 10, 4.4, 5201, 'https://www.flipkart.com/search?q=iphone+15', TRUE, 1),
  (1, 4, 73999, 79900, 7, 4.3, 1203, 'https://www.croma.com/searchB?q=iphone+15', TRUE, 3),
  (1, 5, 74999, 79900, 6, 4.3, 987, 'https://www.reliancedigital.in/search?q=iphone+15', FALSE, 5),
  (1, 7, 72499, 79900, 9, 4.2, 456, 'https://www.vijaysales.com/search?query=iphone+15', TRUE, 4);

-- Samsung S23 (product 2)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (2, 1, 54999, 74999, 27, 4.4, 6732, 'https://www.amazon.in/s?k=samsung+galaxy+s23', TRUE, 2),
  (2, 2, 52999, 74999, 29, 4.3, 8901, 'https://www.flipkart.com/search?q=samsung+s23', TRUE, 1),
  (2, 4, 55999, 74999, 25, 4.2, 2341, 'https://www.croma.com/searchB?q=samsung+s23', TRUE, 3),
  (2, 5, 56499, 74999, 25, 4.1, 1876, 'https://www.reliancedigital.in/search?q=samsung+s23', TRUE, 5),
  (2, 3, 53499, 74999, 29, 4.0, 3210, 'https://www.snapdeal.com/search?keyword=samsung+s23', TRUE, 6);

-- MacBook Pro (product 3)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (3, 1, 168900, 199900, 15, 4.8, 1243, 'https://www.amazon.in/s?k=macbook+pro+14+m3', TRUE, 2),
  (3, 2, 169900, 199900, 15, 4.7, 987, 'https://www.flipkart.com/search?q=macbook+pro+m3', TRUE, 3),
  (3, 4, 171900, 199900, 14, 4.6, 543, 'https://www.croma.com/searchB?q=macbook+pro+14', TRUE, 2),
  (3, 5, 172900, 199900, 13, 4.6, 432, 'https://www.reliancedigital.in/search?q=macbook+pro+14', FALSE, 7),
  (3, 7, 170900, 199900, 14, 4.5, 321, 'https://www.vijaysales.com/search?query=macbook+pro', TRUE, 4);

-- Sony WH-1000XM5 (product 4)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (4, 1, 24990, 34990, 29, 4.7, 12430, 'https://www.amazon.in/s?k=sony+wh1000xm5', TRUE, 1),
  (4, 2, 23999, 34990, 31, 4.6, 9870, 'https://www.flipkart.com/search?q=sony+wh1000xm5', TRUE, 2),
  (4, 4, 25990, 34990, 26, 4.5, 4321, 'https://www.croma.com/searchB?q=sony+wh1000xm5', TRUE, 3),
  (4, 5, 26490, 34990, 24, 4.5, 3210, 'https://www.reliancedigital.in/search?q=sony+wh1000xm5', TRUE, 5),
  (4, 7, 24490, 34990, 30, 4.4, 1876, 'https://www.vijaysales.com/search?query=sony+wh1000xm5', TRUE, 4),
  (4, 3, 22999, 34990, 34, 4.2, 5432, 'https://www.snapdeal.com/search?keyword=sony+wh1000xm5', TRUE, 7);

-- Samsung TV (product 5)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (5, 1, 64990, 99990, 35, 4.4, 5678, 'https://www.amazon.in/s?k=samsung+55+4k+qled+tv', TRUE, 5),
  (5, 2, 62990, 99990, 37, 4.3, 7890, 'https://www.flipkart.com/search?q=samsung+55+qled+tv', TRUE, 7),
  (5, 4, 65990, 99990, 34, 4.4, 2345, 'https://www.croma.com/searchB?q=samsung+55+qled', TRUE, 5),
  (5, 5, 66990, 99990, 33, 4.3, 1876, 'https://www.reliancedigital.in/search?q=samsung+55+qled', TRUE, 7),
  (5, 7, 63490, 99990, 37, 4.2, 987, 'https://www.vijaysales.com/search?query=samsung+55+qled', TRUE, 6);

-- Nike shoes (product 6)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (6, 1, 7495, 11995, 37, 4.3, 23450, 'https://www.amazon.in/s?k=nike+air+max+270', TRUE, 2),
  (6, 2, 6999, 11995, 42, 4.2, 34560, 'https://www.flipkart.com/search?q=nike+air+max+270', TRUE, 1),
  (6, 8, 7195, 11995, 40, 4.4, 45670, 'https://www.myntra.com/nike+air+max', TRUE, 3),
  (6, 6, 5999, 11995, 50, 3.9, 12340, 'https://www.meesho.com/search?q=nike+air+max', TRUE, 7),
  (6, 3, 6499, 11995, 46, 4.0, 8760, 'https://www.snapdeal.com/search?keyword=nike+air+max', TRUE, 6);

-- Washing Machine (product 7)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (7, 1, 28990, 42000, 31, 4.2, 6790, 'https://www.amazon.in/s?k=whirlpool+7kg+front+load+washing+machine', TRUE, 5),
  (7, 2, 27990, 42000, 33, 4.1, 9870, 'https://www.flipkart.com/search?q=whirlpool+7kg+front+load', TRUE, 7),
  (7, 4, 29990, 42000, 29, 4.2, 3450, 'https://www.croma.com/searchB?q=whirlpool+7kg+front+load', TRUE, 5),
  (7, 5, 30490, 42000, 27, 4.1, 2340, 'https://www.reliancedigital.in/search?q=whirlpool+washing+machine', FALSE, 10);

-- Bosch Refrigerator (product 8)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (8, 1, 39990, 56990, 30, 4.3, 4560, 'https://www.amazon.in/s?k=bosch+364l+double+door+refrigerator', TRUE, 7),
  (8, 2, 38499, 56990, 32, 4.2, 6780, 'https://www.flipkart.com/search?q=bosch+double+door+refrigerator', TRUE, 7),
  (8, 4, 40990, 56990, 28, 4.3, 2340, 'https://www.croma.com/searchB?q=bosch+refrigerator', TRUE, 5),
  (8, 5, 41490, 56990, 27, 4.2, 1876, 'https://www.reliancedigital.in/search?q=bosch+refrigerator', TRUE, 10);

-- HP Laptop (product 9)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (9, 1, 52990, 71990, 26, 4.2, 3450, 'https://www.amazon.in/s?k=hp+pavilion+gaming+laptop+i5', TRUE, 3),
  (9, 2, 49999, 71990, 31, 4.1, 5670, 'https://www.flipkart.com/search?q=hp+pavilion+gaming+laptop', TRUE, 3),
  (9, 4, 53990, 71990, 25, 4.1, 1230, 'https://www.croma.com/searchB?q=hp+pavilion+gaming', TRUE, 5),
  (9, 7, 51490, 71990, 28, 4.0, 876, 'https://www.vijaysales.com/search?query=hp+pavilion+gaming', TRUE, 6),
  (9, 3, 48999, 71990, 32, 3.9, 4320, 'https://www.snapdeal.com/search?keyword=hp+pavilion+gaming+laptop', TRUE, 8);

-- AirPods Pro (product 10)
INSERT INTO product_prices (product_id, store_id, price, original_price, discount, rating, reviews, product_url, in_stock, delivery_days) VALUES
  (10, 1, 22999, 24900, 8, 4.7, 8976, 'https://www.amazon.in/s?k=airpods+pro+2nd+gen', TRUE, 1),
  (10, 2, 22499, 24900, 10, 4.6, 12340, 'https://www.flipkart.com/search?q=airpods+pro+2nd+gen', TRUE, 2),
  (10, 4, 23499, 24900, 6, 4.6, 4560, 'https://www.croma.com/searchB?q=airpods+pro', TRUE, 3),
  (10, 5, 23999, 24900, 4, 4.5, 3210, 'https://www.reliancedigital.in/search?q=airpods+pro', TRUE, 5);
