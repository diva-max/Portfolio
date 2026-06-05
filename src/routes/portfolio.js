// src/routes/portfolio.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/portfolioController');
const kontakCtrl = require('../controllers/kontakController');
const { pool } = require('../config/database');

// === PORTOFOLIO PUBLIC ===
router.get('/portfolio', ctrl.getAll);
router.get('/profil', ctrl.getProfil);
router.get('/pengalaman', ctrl.getPengalaman);
router.get('/proyek', ctrl.getProyek);
router.get('/keahlian', ctrl.getKeahlian);

// === KONTAK ===
router.post('/kontak', kontakCtrl.kirimPesan);

// === ANALYTICS (track kunjungan) ===
router.post('/track', async (req, res) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const ua = req.headers['user-agent'] || '';
    const referer = req.headers.referer || '';
    const halaman = req.body.halaman || '/';
    await pool.query(
      'INSERT INTO kunjungan (halaman, ip_address, user_agent, referer) VALUES (?,?,?,?)',
      [halaman, ip, ua.substring(0, 500), referer.substring(0, 500)]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

module.exports = router;
