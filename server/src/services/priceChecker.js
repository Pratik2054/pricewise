const cron = require('node-cron');
const { pool } = require('../db/connection');
const { sendPriceDropAlert } = require('./emailService');
const { realSearch } = require('./realSearch');

async function checkPriceAlerts() {
  console.log('[PriceChecker] Running price alert check...');
  let alertsSent = 0;

  try {
    const { rows: alerts } = await pool.query(
      `SELECT id, email, product_name, product_image, search_query,
              store_name, target_price, current_price, product_url
       FROM price_alerts WHERE is_active = TRUE`
    );

    for (const alert of alerts) {
      try {
        const results = await realSearch(alert.search_query);

        const { titleSimilarity } = require('./storeMap');
        const product = results.find((p) => titleSimilarity(p.name, alert.product_name) >= 0.5);

        if (!product) {
          console.warn(`[PriceChecker] Product not found for alert ${alert.id}: "${alert.product_name}"`);
          continue;
        }

        let targetStore = alert.store_name
          ? product.stores.find((s) => s.store === alert.store_name && s.in_stock)
          : product.stores.find((s) => s.in_stock);

        if (!targetStore) continue;

        const latestPrice = targetStore.price;
        const targetPrice = parseFloat(alert.target_price);
        const prevPrice = parseFloat(alert.current_price);

        await pool.query(
          'INSERT INTO price_history (product_name, store_name, price) VALUES ($1, $2, $3)',
          [alert.product_name, targetStore.store, latestPrice]
        ).catch(() => {});

        await pool.query(
          'UPDATE price_alerts SET current_price = $1, last_checked = NOW() WHERE id = $2',
          [latestPrice, alert.id]
        );

        if (latestPrice <= targetPrice) {
          await sendPriceDropAlert({
            email: alert.email,
            productName: alert.product_name,
            storeName: targetStore.store,
            oldPrice: prevPrice,
            newPrice: latestPrice,
            productUrl: targetStore.url || alert.product_url || '#',
          });
          alertsSent++;

          await pool.query(
            'UPDATE price_alerts SET is_active = FALSE WHERE id = $1',
            [alert.id]
          );
        }
      } catch (alertErr) {
        console.error(`[PriceChecker] Error on alert ${alert.id}:`, alertErr.message);
      }
    }

    console.log(`[PriceChecker] Done — ${alertsSent} alert(s) sent out of ${alerts.length} active.`);
  } catch (err) {
    console.error('[PriceChecker] Fatal error:', err.message);
  }
}

function startPriceChecker() {
  cron.schedule('0 9 * * *', checkPriceAlerts, { timezone: 'Asia/Kolkata' });
  console.log('[PriceChecker] Scheduled daily at 9 AM IST');
}

module.exports = { startPriceChecker, checkPriceAlerts };
