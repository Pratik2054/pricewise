const express = require('express');
const router = express.Router();
const { createAlert, getAlertsByEmail, deleteAlert, getPriceHistory } = require('../controllers/alertController');
const { sendPriceDropAlert } = require('../services/emailService');
const { checkPriceAlerts } = require('../services/priceChecker');

router.post('/', createAlert);
router.get('/email/:email', getAlertsByEmail);
router.delete('/:id', deleteAlert);
router.get('/history/:product_name', getPriceHistory);

// Send a test email to verify SMTP credentials are working
router.post('/test-email', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'email is required' });
  try {
    const info = await sendPriceDropAlert({
      email,
      productName: 'Samsung Galaxy S25 Ultra 5G',
      storeName: 'Amazon',
      oldPrice: 120000,
      newPrice: 89999,
      productUrl: 'https://www.amazon.in/dp/B0DVC6RV6P',
    });
    res.json({ success: true, message: `Test email sent to ${email}`, messageId: info.messageId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Manually trigger the price-check cron (useful for testing without waiting for 9 AM)
router.post('/run-check', async (req, res) => {
  res.json({ message: 'Price check started in background' });
  checkPriceAlerts().catch((e) => console.error('[run-check]', e.message));
});

module.exports = router;
