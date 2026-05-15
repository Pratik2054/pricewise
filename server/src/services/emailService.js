const nodemailer = require('nodemailer');

let transporter;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Ethereal fake SMTP for development
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('Dev email account created. Preview at https://ethereal.email');
  }

  return transporter;
}

async function sendPriceDropAlert({ email, productName, storeName, oldPrice, newPrice, productUrl }) {
  const transport = await getTransporter();

  const savings = oldPrice - newPrice;
  const discountPct = Math.round((savings / oldPrice) * 100);

  const info = await transport.sendMail({
    from: `"PriceWise Alerts" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: `Price Drop! ${productName} is now ₹${newPrice.toLocaleString('en-IN')}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #2563EB, #1e40af); padding: 24px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">PriceWise</h1>
          <p style="color: #bfdbfe; margin: 8px 0 0;">Price Drop Alert</p>
        </div>

        <div style="background: white; padding: 32px; border: 1px solid #e5e7eb; border-top: none;">
          <div style="background: #f0fdf4; border: 2px solid #22c55e; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 24px;">
            <p style="color: #15803d; font-size: 14px; margin: 0 0 4px; font-weight: 600;">PRICE DROPPED!</p>
            <p style="font-size: 36px; font-weight: 800; color: #166534; margin: 0;">
              ₹${newPrice.toLocaleString('en-IN')}
            </p>
            <p style="color: #6b7280; font-size: 13px; margin: 4px 0 0;">
              Was ₹${oldPrice.toLocaleString('en-IN')} — You save ₹${savings.toLocaleString('en-IN')} (${discountPct}%)
            </p>
          </div>

          <h2 style="font-size: 18px; color: #111827; margin: 0 0 8px;">${productName}</h2>
          <p style="color: #6b7280; margin: 0 0 24px;">Available on <strong>${storeName}</strong></p>

          <a href="${productUrl}" target="_blank"
             style="display: inline-block; background: #2563EB; color: white; padding: 14px 32px;
                    border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
            Buy Now →
          </a>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">
            You received this because you set up a price alert on PriceWise.<br>
            Prices may change rapidly — act fast!
          </p>
        </div>
      </div>
    `,
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) console.log('Email preview:', previewUrl);
  return info;
}

module.exports = { sendPriceDropAlert };
