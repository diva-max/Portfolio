// src/routes/admin.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const kontakCtrl = require('../controllers/kontakController');
const { requireAuth } = require('../middleware/auth');

// === AUTH ===
router.post('/login', ctrl.login);

// === SEMUA ROUTE DIBAWAH INI BUTUH TOKEN ===
router.use(requireAuth);

// Analytics dashboard
router.get('/analytics', ctrl.getAnalytics);

// Profil
router.put('/profil', ctrl.updateProfil);

// Pengalaman Kerja
router.post('/pengalaman', ctrl.tambahPengalaman);
router.put('/pengalaman/:id', ctrl.updatePengalaman);
router.delete('/pengalaman/:id', ctrl.hapusPengalaman);

// Proyek
router.post('/proyek', ctrl.tambahProyek);
router.put('/proyek/:id', ctrl.updateProyek);
router.delete('/proyek/:id', ctrl.hapusProyek);

// Keahlian
router.post('/keahlian', ctrl.tambahKeahlian);
router.delete('/keahlian/:id', ctrl.hapusKeahlian);

// Pesan Kontak (inbox)
router.get('/pesan', kontakCtrl.getPesan);
router.patch('/pesan/:id/baca', kontakCtrl.tandaiBaca);
router.delete('/pesan/:id', kontakCtrl.hapusPesan);

module.exports = router;
