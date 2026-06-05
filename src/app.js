// src/app.js — Entry Point Utama
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { testConnection } = require('./config/database');
const { pool } = require('./config/database');
const bcrypt = require('bcryptjs');

const portfolioRoutes = require('./routes/portfolio');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// MIDDLEWARE KEAMANAN
// ============================================================

app.use(helmet({
  contentSecurityPolicy: false, // Agar tidak block CDN external di HTML
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Rate limiting untuk API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100,
  message: { success: false, message: 'Terlalu banyak request. Coba lagi dalam 15 menit.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting ketat untuk form kontak (anti spam)
const kontakLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 5,
  message: { success: false, message: 'Terlalu banyak pesan. Coba lagi dalam 1 jam.' },
});

app.use('/api', apiLimiter);
app.use('/api/kontak', kontakLimiter);

// ============================================================
// SERVE FILE STATIS (HTML portofolio & upload foto)
// ============================================================

app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ============================================================
// ROUTES API
// ============================================================

app.use('/api', portfolioRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Fallback: serve index.html untuk semua route yang bukan /api
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../public/index.html'));
  } else {
    res.status(404).json({ success: false, message: 'Route tidak ditemukan.' });
  }
});

// ============================================================
// ERROR HANDLER GLOBAL
// ============================================================

app.use((err, req, res, next) => {
  console.error('💥 Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan server.'
      : err.message,
  });
});

// ============================================================
// SETUP ADMIN PERTAMA KALI
// ============================================================

async function setupAdminAwal() {
  try {
    const [rows] = await pool.query('SELECT id FROM admin_users LIMIT 1');
    if (rows.length === 0) {
      const username = process.env.ADMIN_USERNAME || 'admin';
      const password = process.env.ADMIN_PASSWORD || 'admin123';
      const hash = await bcrypt.hash(password, 12);
      await pool.query('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)', [username, hash]);
      console.log(`✅ Admin awal dibuat — username: "${username}"`);
      console.log(`⚠️  Segera ganti password di .env setelah login pertama!`);
    }
  } catch (err) {
    console.error('⚠️ Gagal setup admin awal:', err.message);
  }
}

// ============================================================
// START SERVER
// ============================================================

async function start() {
  await testConnection();
  await setupAdminAwal();

  app.listen(PORT, () => {
    console.log('');
    console.log('🚀 ========================================');
    console.log(`   Portfolio Backend - Diva Rizky Azzami`);
    console.log(`   Server: http://localhost:${PORT}`);
    console.log(`   API:    http://localhost:${PORT}/api`);
    console.log(`   Admin:  POST /api/admin/login`);
    console.log('   ========================================');
    console.log('');
  });
}

start();
