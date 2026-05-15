const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const axios = require('axios');
const { pool } = require('../db/connection');
const { authRequired, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// ── Mailer ─────────────────────────────────────────────────────────────────
let mailer;
async function getMailer() {
  if (mailer) return mailer;
  if (process.env.SMTP_HOST) {
    mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    const account = await nodemailer.createTestAccount();
    mailer = nodemailer.createTransport({
      host: 'smtp.ethereal.email', port: 587,
      auth: { user: account.user, pass: account.pass },
    });
    console.log('📧 Ethereal test account:', account.user);
  }
  return mailer;
}

function issueToken(user) {
  return jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
}

// ── Password auth ──────────────────────────────────────────────────────────
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) return res.status(409).json({ error: 'Email already in use' });
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
      [name.trim(), email.toLowerCase().trim(), hash]
    );
    const user = { id: result.rows[0].id, name: name.trim(), email: email.toLowerCase().trim() };
    res.json({ token: issueToken(user), user });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid email or password' });
    const user = result.rows[0];
    if (!user.password_hash) return res.status(401).json({ error: 'This account uses Google or OTP login' });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });
    res.json({ token: issueToken(user), user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', authRequired, (req, res) => res.json({ user: req.user }));

// ── OTP auth ───────────────────────────────────────────────────────────────
router.post('/otp/send', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires = new Date(Date.now() + 10 * 60 * 1000);
    await pool.query('DELETE FROM otp_codes WHERE email = $1', [email.toLowerCase().trim()]);
    await pool.query(
      'INSERT INTO otp_codes (email, code, expires_at) VALUES ($1, $2, $3)',
      [email.toLowerCase().trim(), code, expires]
    );

    const transport = await getMailer();
    const info = await transport.sendMail({
      from: `"PriceWise" <${process.env.SMTP_FROM || 'noreply@pricewise.in'}>`,
      to: email,
      subject: `Your PriceWise login code: ${code}`,
      html: `
        <div style="font-family:-apple-system,sans-serif;max-width:400px;margin:0 auto;padding:32px 24px">
          <h2 style="color:#0f172a">Your PriceWise login code</h2>
          <div style="font-size:40px;font-weight:900;letter-spacing:12px;color:#4f46e5;background:#f1f5f9;border-radius:16px;padding:20px;text-align:center;margin-bottom:24px">${code}</div>
          <p style="color:#94a3b8;font-size:12px">Expires in 10 minutes · Never share this code</p>
        </div>
      `,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) console.log('📧 OTP preview:', previewUrl);
    res.json({ success: true, preview: previewUrl || null });
  } catch (err) {
    console.error('OTP send error:', err);
    res.status(500).json({ error: 'Failed to send OTP email' });
  }
});

router.post('/otp/verify', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Email and code required' });
  try {
    const otpResult = await pool.query(
      'SELECT * FROM otp_codes WHERE email = $1 AND code = $2 AND expires_at > NOW() AND used = false',
      [email.toLowerCase().trim(), code.trim()]
    );
    if (otpResult.rows.length === 0) return res.status(401).json({ error: 'Invalid or expired code' });
    await pool.query('UPDATE otp_codes SET used = true WHERE id = $1', [otpResult.rows[0].id]);

    const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    let user;
    if (existing.rows.length > 0) {
      user = existing.rows[0];
    } else {
      const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const result = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
        [name, email.toLowerCase().trim(), '']
      );
      user = { id: result.rows[0].id, name, email: email.toLowerCase().trim() };
    }
    res.json({ token: issueToken(user), user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('OTP verify error:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// ── Google OAuth ───────────────────────────────────────────────────────────
const CLIENT_URL      = process.env.CLIENT_URL  || 'http://localhost:4000';
const SERVER_URL      = process.env.SERVER_URL  || 'http://localhost:5001';
const GOOGLE_REDIRECT = `${SERVER_URL}/api/auth/google/callback`;

router.get('/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.redirect(`${CLIENT_URL}/?auth_error=google_not_configured`);
  const params = new URLSearchParams({
    client_id: clientId, redirect_uri: GOOGLE_REDIRECT,
    response_type: 'code', scope: 'openid email profile',
    access_type: 'offline', prompt: 'select_account',
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

router.get('/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) return res.redirect(`${CLIENT_URL}/?auth_error=google_denied`);
  try {
    const tokenRes = await axios.post('https://oauth2.googleapis.com/token', {
      code, client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT, grant_type: 'authorization_code',
    });
    const userRes = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` },
    });
    const { email, name, id: googleId } = userRes.data;

    const existing = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR google_id = $2',
      [email.toLowerCase(), googleId]
    );
    let user;
    if (existing.rows.length > 0) {
      user = existing.rows[0];
      if (!user.google_id) await pool.query('UPDATE users SET google_id = $1 WHERE id = $2', [googleId, user.id]);
    } else {
      const result = await pool.query(
        'INSERT INTO users (name, email, password_hash, google_id) VALUES ($1, $2, $3, $4) RETURNING id',
        [name, email.toLowerCase(), '', googleId]
      );
      user = { id: result.rows[0].id, name, email: email.toLowerCase() };
    }

    const token = issueToken({ id: user.id, name: user.name, email: user.email });
    const params = new URLSearchParams({ token, id: user.id, name: user.name, email: user.email });
    res.redirect(`${CLIENT_URL}/auth/callback?${params}`);
  } catch (err) {
    console.error('Google OAuth error:', err.response?.data || err.message);
    res.redirect(`${CLIENT_URL}/?auth_error=google_failed`);
  }
});

module.exports = router;
